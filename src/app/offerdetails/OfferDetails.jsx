import { useParams, useLocation, Link } from "react-router-dom";
import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { ShoppingCart, ArrowLeft, Share2, Heart, Shield, Truck, Clock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import SectionBanner from "@/components/reusable/SectionBanner";
import Loader from "@/components/reusable/Loader";
import NewsLetter from "@/components/home/NewsLetter";
import ProductPreview from "./ProductPreview";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";

// Utility function to derive price range
const derivePriceRange = (offerProducts = []) => {
  const prices = offerProducts
    .map((item) => {
      const product = item?.product;
      if (!product) return null;

      const discount = Number(product.discount_price);
      const regular = Number(product.regular_price);

      if (!Number.isNaN(discount) && discount > 0) {
        if (!Number.isNaN(regular) && regular > 0) {
          return Math.min(discount, regular);
        }
        return discount;
      }

      if (!Number.isNaN(regular) && regular > 0) {
        return regular;
      }

      return null;
    })
    .filter((value) => value !== null);

  if (!prices.length) {
    return null;
  }

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
};

// Product List Component
const ProductList = ({ products = [] }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-semibold text-gray-900">Products Included in this Offer</h3>
    <div className="grid gap-3">
      {products.map((product, index) => (
        <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <img
            src={product.image}
            alt={product.name}
            className="w-12 h-12 object-cover rounded-md"
          />
          <span className="text-sm font-medium text-gray-700">{product.name}</span>
        </div>
      ))}
    </div>
  </div>
);


// Main Offer Summary Component
const OfferSummary = ({
  offerData,
  productCount,
  summaryHtml,
  discount,
  onAddToCart,
  isAddingToCart,
  addToCartLabel,
  addToCartLoadingLabel,
  isAddToCartDisabled,
  addToCartDisabledLabel,
  products = [],
  isWishlisted,
  onWishlistToggle,
  isWishlistLoading
}) => {
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    setIsSharing(true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: offerData.title,
          text: offerData.description,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.log('Sharing cancelled');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title and Actions */}
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {offerData.title || "Offer Details"}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onWishlistToggle}
            className="p-2 h-auto"
            disabled={isWishlistLoading}
          >
            <Heart
              className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600"}`}
            />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="p-2 h-auto"
          >
            <Share2 className="w-5 h-5 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Description */}
      {summaryHtml && (
        <p className="text-lg text-gray-600 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: summaryHtml }}
        />
      )}

      {/* Price Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">KWD {offerData.discount_price || offerData.total_price}</span>
            {discount > 0 && (
              <span className="text-xl text-gray-500 line-through">KWD {offerData.total_price}</span>
            )}
          </div>
          {discount > 0 && (
            <div className="px-2 py-1 bg-red-100 text-red-800 text-sm font-medium rounded">
              Save {discount}%
            </div>
          )}
        </div>
        {discount > 0 && (
          <p className="text-sm text-gray-600">
            You save KWD {(parseFloat(offerData.total_price) - parseFloat(offerData.discount_price)).toFixed(2)}
          </p>
        )}
      </div>

      <hr className="border-gray-200" />

      {/* Product Count */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span className="font-medium">{productCount} products</span>
        <span>•</span>
        <span>Brand: Alluredevine</span>
      </div>


      {/* Product List */}
      <ProductList products={products} />

      {/* Add to Cart Section */}
      <div className="space-y-4 pt-4">
        {productCount > 0 && onAddToCart && (
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={onAddToCart}
              disabled={isAddingToCart || isAddToCartDisabled}
              className={`
                flex-1 max-w-52 h-14 text-lg font-semibold cursor-pointer 
      flex items-center justify-center gap-2 
      bg-foreground text-white 
      rounded-none   transition-all duration-200
      hover:scale-[1.02] hover:bg-foreground/90
      active:scale-[0.98]
      disabled:bg-gray-300 disabled:cursor-not-allowed 
              `}
            >
              {isAddingToCart ? (
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{addToCartLoadingLabel}</span>
                </div>
              ) : isAddToCartDisabled ? (
                <span>{addToCartDisabledLabel}</span>
              ) : (
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-5 h-5" />
                  <span>{addToCartLabel}</span>
                </div>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const OfferDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const preload = location.state?.offer || null;
  const { t } = useTranslation();
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();

  const [offerData, setOfferData] = useState(preload);
  const [loading, setLoading] = useState(!preload);
  const [error, setError] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const fetchOffer = useCallback(async () => {
    if (!id) {
      setError("Offer ID is required");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      setLoading(true);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const token = user?.token || null;
      const headers = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/get-offers-details/${id}`,
        {
          signal: controller.signal,
          timeout: 10000,
          headers,
        },
      );

      clearTimeout(timeoutId);

      if (response.data?.status && response.data?.data) {
        setOfferData(response.data.data);
        // Set wishlist status if available
        if (typeof response.data.data.is_wishlisted !== "undefined") {
          setIsWishlisted(Boolean(response.data.data.is_wishlisted));
        }
      } else {
        throw new Error(response.data?.message || "Failed to load offer details");
      }
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message || "Network error occurred"
        : err.message || "Something went wrong";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [id, user?.token]);

  useEffect(() => {
    if (!preload) {
      fetchOffer();
    }
  }, [fetchOffer, preload]);

  const mergedData = offerData || preload;
  const offerProducts = Array.isArray(mergedData?.products) ? mergedData.products : [];

  // Build gallery from offer products
  const galleryImages = useMemo(() => {
    if (!offerProducts || offerProducts.length === 0) {
      return [{ image: "/images/placeholder.jpg" }];
    }

    return offerProducts.map(product => ({
      image: product.image || "/images/placeholder.jpg",
      name: product.name || ""
    }));
  }, [offerProducts]);


  const handleAddToCart = useCallback(async () => {
    if (!user) {
      openLoginModal();
      toast.error(t("auth.loginRequired"));
      return;
    }

    if (!mergedData) {
      toast.error(t("products.productNotFound"));
      return;
    }

    if (isAddingToCart) {
      return;
    }

    setIsAddingToCart(true);

    try {
      const token = user?.token;
      if (!token) {
        openLoginModal();
        toast.error(t("auth.loginRequired"));
        return;
      }

      // Use offer id as product_id for the cart
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/add-to-cart/product`,
        {
          product_id: mergedData.id,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.status) {
        toast.success(t("home.addedToCart", {
          name: mergedData.title || "Offer",
          quantity: 1,
        }));
        window.dispatchEvent(new Event("cartUpdated"));
      } else {
        toast.error(response.data.message || t("home.addToCartFailed"));
      }
    } catch (error) {
      console.error("Error adding offer to cart:", error);

      if (error.response?.status === 401) {
        toast.error(t("auth.loginFailed"));
        openLoginModal();
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(t("home.addToCartFailed"));
      }
    } finally {
      setIsAddingToCart(false);
    }
  }, [mergedData, user, openLoginModal, t, isAddingToCart]);

  const handleWishlistToggle = useCallback(async () => {
    if (!user) {
      openLoginModal();
      toast.error(t("auth.loginRequired"));
      return;
    }

    if (isWishlistLoading) return;

    if (!mergedData?.id) {
      toast.error(t("products.productNotFound"));
      return;
    }

    setIsWishlistLoading(true);

    try {
      const token = user?.token;
      if (!token) {
        openLoginModal();
        toast.error(t("auth.loginRequired"));
        return;
      }

      const formData = new FormData();
      formData.append("product_id", mergedData.id);

      const endpoint = isWishlisted ? "/wishlist-delete" : "/wishlist/create";

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}${endpoint}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        const nextState = !isWishlisted;
        setIsWishlisted(nextState);
        window.dispatchEvent(new Event("wishlistUpdated"));
        toast.success(nextState ? t("common.addToWishlist") : t("common.removeFromWishlist"));
      } else {
        throw new Error(`API returned status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);

      if (error.response?.status === 401) {
        toast.error(t("auth.loginFailed"));
        openLoginModal();
      } else if (error.response?.status === 404) {
        toast.error(t("errors.productNotFound"));
      } else if (error.response?.status === 500) {
        toast.error(t("errors.somethingWentWrong"));
      } else {
        toast.error(t("common.tryAgain"));
      }
    } finally {
      setIsWishlistLoading(false);
    }
  }, [mergedData?.id, isWishlisted, isWishlistLoading, user, openLoginModal, t]);

  const shouldShowLoader = loading && !offerData;
  const shouldShowError = error && !offerData;

  if (shouldShowLoader) {
    return (
      <div className="container py-20 text-center">
        <Loader />
      </div>
    );
  }

  if (shouldShowError) {
    return (
      <div className="container py-20 text-center">
        <div className="max-w-md mx-auto">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Offer Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The offer you're looking for doesn't exist."}</p>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={fetchOffer}
              className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Try Again
            </button>
            <Link
              to="/offers"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back to Offers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const summaryHtml = mergedData?.description || "";
  const discount = parseFloat(mergedData?.discount) || 0;

  return (
    <div className="min-h-screen bg-white">
      <SectionBanner
        title={mergedData?.title || "Offer Details"}
        subtitle="Exclusive Offer"
      />

      <div className="container px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mt-20">
          <div className="lg:sticky lg:top-4 self-start">
            <ProductPreview gallery={galleryImages} />
          </div>

          {/* Offer Summary */}
          <div className="lg:sticky lg:top-4">
            <OfferSummary
              offerData={mergedData || {}}
              productCount={offerProducts.length}
              summaryHtml={summaryHtml}
              discount={discount}
              onAddToCart={offerProducts.length > 0 ? handleAddToCart : null}
              isAddingToCart={isAddingToCart}
              addToCartLabel={t("common.addToCart") || "Add Offer to Cart"}
              addToCartLoadingLabel={t("common.loading") || "Adding..."}
              isAddToCartDisabled={false}
              addToCartDisabledLabel={t("products.productOutOfStock") || "Out of Stock"}
              products={offerProducts}
              isWishlisted={isWishlisted}
              onWishlistToggle={handleWishlistToggle}
              isWishlistLoading={isWishlistLoading}
            />
          </div>
        </div>
      </div>

      <div className="bg-gray-50">
        <NewsLetter />
      </div>
    </div>
  );
};

export default OfferDetails;