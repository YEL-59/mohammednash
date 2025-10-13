import { useParams, useLocation, Link } from "react-router-dom";
import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { MoveRight, ShoppingBag } from "lucide-react";

import SectionBanner from "@/components/reusable/SectionBanner";
import ProductGallery from "@/components/products/ProductGallery";
import Loader from "@/components/reusable/Loader";
import NewsLetter from "@/components/home/NewsLetter";
import ProductCard from "@/components/products/ProductCard";

const buildGallery = (offerData = {}, offerProducts = []) => {
  const seen = new Set();
  const images = [];

  const pushImage = (src) => {
    if (!src || typeof src !== "string") return;
    const trimmed = src.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    images.push({ image_path: trimmed });
  };

  pushImage(offerData.image);

  offerProducts.forEach((item) => {
    const product = item?.product;
    if (!product) return;

    const gallery = Array.isArray(product.gallery_images)
      ? product.gallery_images
      : [];

    if (gallery.length > 0) {
      gallery.forEach((image) => {
        if (!image) return;
        if (typeof image === "object") {
          pushImage(image.image_path || image.url);
        } else {
          pushImage(image);
        }
      });
      return;
    }

    pushImage(product.product_image);
  });

  if (images.length === 0) {
    images.push({ image_path: offerData.image || "/images/placeholder.jpg" });
  }

  return images;
};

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

const OfferSummary = ({ offerData, priceRange, productCount, summaryHtml }) => (
  <div className="space-y-6">
    <div className="space-y-4">
      <h1 className="text-3xl lg:text-4xl font-semibold text-gray-900 leading-tight">
        {offerData.offer_name || "Offer Details"}
      </h1>
      {summaryHtml && (
        <div
          className="text-lg text-gray-600 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: summaryHtml }}
        />
      )}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
        <p className="text-sm font-medium text-gray-500">Products included</p>
        <p className="text-3xl font-semibold text-gray-900 mt-1">{productCount}</p>
      </div>
      {priceRange && (
        <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
          <p className="text-sm font-medium text-gray-500">Price range</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            KWD {priceRange.min.toFixed(3)}
            {priceRange.min !== priceRange.max && (
              <span className="text-base font-medium text-gray-500"> — KWD {priceRange.max.toFixed(3)}</span>
            )}
          </p>
        </div>
      )}
    </div>

    <div className="flex flex-wrap gap-3 pt-2">
      <Link
        to="/offers"
        className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gray-200 text-gray-700 hover:border-[#cfa54b] hover:text-[#cfa54b] transition-colors"
      >
        Back to offers
      </Link>
      {productCount > 0 && (
        <a
          href="#offer-products"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-accent-foreground text-accent hover:bg-accent-foreground/90 transition-colors"
        >
          Explore products <MoveRight className="w-4 h-4" />
        </a>
      )}
    </div>
  </div>
);

const OfferDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const preload = location.state?.offer || null;

  const [offerData, setOfferData] = useState(preload);
  const [loading, setLoading] = useState(!preload);
  const [error, setError] = useState(null);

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

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/get-offer-details`,
        { id },
        {
          signal: controller.signal,
          timeout: 10000,
        },
      );

      clearTimeout(timeoutId);

      if (response.data?.status && response.data?.data) {
        setOfferData(response.data.data);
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
  }, [id]);

  useEffect(() => {
    fetchOffer();
  }, [fetchOffer]);

  if (loading && !offerData) {
    return (
      <div className="container py-20 text-center">
        <Loader />
      </div>
    );
  }

  if (error && !offerData) {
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
              className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary/80 transition-colors"
            >
              Try Again
            </button>
            <Link
              to="/offers"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-50 transition-colors"
            >
              Back to Offers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mergedData = offerData || preload;
  const offerProducts = Array.isArray(mergedData?.products) ? mergedData.products : [];
  const galleryImages = useMemo(() => buildGallery(mergedData || {}, offerProducts), [mergedData, offerProducts]);
  const priceRange = useMemo(() => derivePriceRange(offerProducts), [offerProducts]);

  const highlightedProduct = offerProducts[0]?.product;
  const descriptionHtml = mergedData?.description || highlightedProduct?.description || "";
  const additionalDescriptionHtml = highlightedProduct?.additional_description || "";
  const summaryHtml = mergedData?.short_description || highlightedProduct?.short_description || "";

  return (
    <div className="min-h-screen">
      <SectionBanner
        title={mergedData?.offer_name || "Offer Details"}
        subtitle="Exclusive Offer"
      />

      <div className="container px-12 md:px-5 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="top-4 self-start mt-20">
            <ProductGallery gallery={galleryImages} />
          </div>

          <div className="mt-8 md:mt-20">
            <OfferSummary
              offerData={mergedData || {}}
              priceRange={priceRange}
              productCount={offerProducts.length}
              summaryHtml={summaryHtml}
            />
          </div>
        </div>

        {(descriptionHtml || additionalDescriptionHtml) && (
          <div className="mt-16 lg:mt-24 mb-16 lg:mb-24 space-y-16">
            {descriptionHtml && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Offer Details</h2>
                <div
                  className="text-gray-700 leading-relaxed prose prose-sm"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              </section>
            )}

            {additionalDescriptionHtml && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Additional Information</h2>
                <div
                  className="text-gray-700 leading-relaxed prose prose-sm"
                  dangerouslySetInnerHTML={{ __html: additionalDescriptionHtml }}
                />
              </section>
            )}
          </div>
        )}
      </div>

      <div className="pt-16 lg:pt-24 bg-white" id="offer-products">
        <div className="container px-12 md:px-5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Products in this Offer</h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#cfa54b] hover:text-[#b8943f]"
            >
              Browse all products <MoveRight className="w-4 h-4" />
            </Link>
          </div>

          {offerProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {offerProducts.map((item) => (
                item?.product ? (
                  <ProductCard
                    key={item.product?.id || item.id}
                    product={item.product}
                  />
                ) : null
              ))}
            </div>
          ) : (
            <div className="text-center py-16 border border-dashed border-gray-300 rounded-lg">
              <ShoppingBag className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <h3 className="text-xl font-medium text-gray-700">No products found</h3>
              <p className="text-gray-500 mt-2">This offer currently has no products.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white">
        <NewsLetter />
      </div>
    </div>
  );
};

export default OfferDetails;