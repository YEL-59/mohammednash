

import { useEffect, useState, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Star, X, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import axios from "axios";
import { useTranslation } from "react-i18next";

// Custom hook for reviews management
const useReviews = (productId) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/get-review`,
        { params: { product_id: productId } }
      );
      if (response.data && Array.isArray(response.data)) {
        setReviews(response.data);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const submitReview = useCallback(async (reviewData, userToken) => {
    if (!userToken) {
      toast.error(t("auth.loginRequired"));
      return false;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/store-review`,
        {
          product_id: productId,
          ...reviewData,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
        }
      );

      if (response.data.status) {
        toast.success(t("products.reviewSubmitted"));
        await fetchReviews();
        return true;
      } else {
        throw new Error(response.data.message || "Failed to submit review");
      }
    } catch (error) {
      toast.error(error.message || t("products.reviewSubmitFailed"));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [productId, fetchReviews]);

  return {
    reviews,
    loading,
    submitting,
    fetchReviews,
    submitReview,
  };
};

// Review Card
const ReviewCard = ({ review }) => {
  const formatDate = useCallback((dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  const getInitials = useCallback((name) => {
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase() : "U";
  }, []);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {getInitials(review.user?.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h4 className="font-semibold text-gray-900 text-sm">
              {review.user?.name || "Customer"}
            </h4>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${i < review.rating_point
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                    }`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(review.created_at)}
            </span>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">
            {review.review_content}
          </p>
        </div>
      </div>
    </div>
  );
};

// Review Form
const ReviewForm = ({ onSubmit, submitting }) => {
  const { t } = useTranslation();
  const [reviewForm, setReviewForm] = useState({
    review_content: "",
    rating_point: 5,
  });
  const [hovered, setHovered] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.review_content.trim()) {
      toast.error(t("products.pleaseWriteReview"));
      return;
    }
    onSubmit(reviewForm);
    setReviewForm({ review_content: "", rating_point: 5 });
    setHovered(0);
  };

  return (
    <div className="w-full mx-auto bg-white border border-gray-200 rounded-lg p-6 my-8">
      <h3 className="text-lg font-bold text-gray-900 mb-4">{t("products.writeReview")}</h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Rating Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t("products.yourRating")}
          </label>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    // Prevent selecting less than 2 stars
                    const finalRating = star < 2 ? 2 : star;
                    setReviewForm((prev) => ({ ...prev, rating_point: finalRating }));
                  }}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className={`transition-transform duration-150 ${star < 2 ? "cursor-not-allowed" : "hover:scale-110"
                    }`}
                  disabled={star < 2}
                >
                  <Star
                    className={`w-7 h-7 transition-colors duration-150 ${(hovered ? star <= hovered : star <= reviewForm.rating_point)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                      }`}
                  />
                </button>
              ))}
            </div>

            <span className="text-sm font-medium text-gray-700">
              {reviewForm.rating_point}.0 / 5.0
            </span>
          </div>
        </div>

        {/* Review Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t("products.yourReview")}
          </label>
          <Textarea
            value={reviewForm.review_content}
            onChange={(e) =>
              setReviewForm((prev) => ({
                ...prev,
                review_content: e.target.value,
              }))
            }
            placeholder={t("products.shareExperience")}
            className="w-full h-24 resize-none"
            required
          />
        </div>

        {/* Submit Button */}
        <div>
          <Button
            type="submit"
            disabled={submitting}
            className="bg-primary hover:bg-primary/80 text-white text-xs px-4 py-2 rounded min-w-[100px]"
          >
            {submitting ? t("products.submitting") : t("products.submitReview")}
          </Button>
        </div>
      </form>
    </div>

  );
};

// Reviews Modal
const ReviewsModal = ({ reviews, onClose }) => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-bold">{t("products.allReviews", { count: reviews.length })}</h2>
          <Button onClick={onClose} variant="ghost" size="sm" className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ✅ Main Review Section (with Rating + Reviews + Form)
const ProductReviewSection = ({
  reviews,
  loading,
  user,
  submitting,
  onReviewSubmit,
  displayedReviews,
  showAllReviews,
  setShowAllReviews,
}) => {
  const { t } = useTranslation();
  return (
    <>
      {/* Write Review Form comes first */}
      {user?.token && (
        <ReviewForm onSubmit={onReviewSubmit} submitting={submitting} />
      )}

      <div className="border border-gray-300 rounded-lg p-6 bg-white">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{t("products.customerReviews", { count: reviews.length })}</h3>
            {reviews.length > 3 && (
              <Button onClick={() => setShowAllReviews(true)} variant="outline" size="sm">
                {t("products.viewAllReviews")}
              </Button>
            )}
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-600">{t("products.loadingReviews")}</p>
            </div>
          ) : displayedReviews.length > 0 ? (
            <div className="space-y-4">
              {displayedReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border-2 border-dashed border-gray-300 py-8 text-center">
              <Star className="mx-auto mb-2 h-8 w-8 text-gray-400" />
              <p className="text-sm text-gray-600">{t("products.noReviewsYet")}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

// Main Product Description
const ProductDescription = ({
  description,
  additional_description,
}) => {
  const { t } = useTranslation();
  // Get id from query string (?id=3)
  const location = useLocation();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const id = searchParams.get("id");
  const { user } = useAuth();
  const [showAllReviews, setShowAllReviews] = useState(false);

  const { reviews, loading, submitting, fetchReviews, submitReview } =
    useReviews(id);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleReviewSubmit = useCallback(
    async (reviewData) => {
      await submitReview(reviewData, user?.token);
    },
    [submitReview, user]
  );

  const displayedReviews = reviews.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Product Description */}
      {description && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">{t("products.description")}</h2>
          <div
            className="text-gray-700 leading-relaxed prose prose-sm"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
      )}

      {/* Additional Info */}
      {additional_description && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {t("products.additionalInfo")}
          </h2>
          <div
            className="text-gray-700 leading-relaxed prose prose-sm"
            dangerouslySetInnerHTML={{ __html: additional_description }}
          />
        </div>
      )}

      {/* Reviews Section */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          {t("products.customerReviewsTitle")}
        </h2>
        <ProductReviewSection
          reviews={reviews}
          loading={loading}
          user={user}
          submitting={submitting}
          onReviewSubmit={handleReviewSubmit}
          displayedReviews={displayedReviews}
          showAllReviews={showAllReviews}
          setShowAllReviews={setShowAllReviews}
        />
        {showAllReviews && (
          <ReviewsModal
            reviews={reviews}
            onClose={() => setShowAllReviews(false)}
          />
        )}
      </div>
    </div>
  );
};

export default ProductDescription;
