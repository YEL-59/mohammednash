import { useParams, useLocation, Link } from "react-router-dom";
import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import SectionBanner from "@/components/reusable/SectionBanner";
import Loader from "@/components/reusable/Loader";
import NewsLetter from "@/components/home/NewsLetter";
import ProductPreview from "./ProductPreview";
import useCartActions from "@/hooks/use-cart-actions";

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

const OfferSummary = ({
  offerData,
  priceRange,
  productCount,
  summaryHtml,
  discount,
  onAddToCart,
  isAddingToCart,
  addToCartLabel,
  addToCartLoadingLabel,
  isAddToCartDisabled,
  addToCartDisabledLabel,
}) => (
  <div className="space-y-6">
    <div className="space-y-4">
      <h1 className="text-3xl lg:text-4xl font-semibold text-gray-900 leading-tight">
        {offerData.title || "Offer Details"}
      </h1>
      {summaryHtml && (
        <div
        className="text-lg text-gray-600 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: summaryHtml }}
        />
      )}
      <div className="flex gap-3 items-center">
        <h1 className="text-2xl font-bold">KWD : {offerData.total_price}</h1>
        {discount && (
          <div className="px-2 py-1 bg-red-100 text-red-800 text-sm font-medium rounded w-24">
            {`Save ${discount}%`}
          </div>
        )}
      </div>
      <hr />
      <h1 className="text-gray-800 font-medium">Brand : <span>Alluredevine</span></h1>
    </div>


    <div className="flex flex-wrap gap-3 pt-2">
      {productCount > 0 && onAddToCart && (
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onAddToCart}
            disabled={isAddingToCart || isAddToCartDisabled}
            className={`
              flex-1 max-w-52 h-14 text-lg font-semibold 
              flex items-center justify-center gap-2 
              bg-foreground text-white 
              rounded-none transition-all duration-200
              hover:scale-[1.02] hover:bg-foreground/90
              active:scale-[0.98]
              cursor-pointer
              disabled:bg-gray-300 disabled:cursor-not-allowed
            `}
          >
            {isAddingToCart ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{addToCartLoadingLabel}</span>
              </div>
            ) : isAddToCartDisabled ? (
              <span>{addToCartDisabledLabel}</span>
            ) : (
              <div className="flex items-center gap-2 px-6">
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

const OfferDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const preload = location.state?.offer || null;
  const { t } = useTranslation();
  const { addToCart } = useCartActions();

  const [offerData, setOfferData] = useState(preload);
  const [loading, setLoading] = useState(!preload);
  const [error, setError] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Use the hook unconditionally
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

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/get-offers-details/${id}`,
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

  const highlightedProduct = offerProducts[0]?.product || null;

  const priceRange = useMemo(() => derivePriceRange(offerProducts), [offerProducts]);
  const primaryInventoryQuantity = highlightedProduct?.inventory?.quantity;
  const isPrimaryProductOutOfStock = typeof primaryInventoryQuantity === "number" && primaryInventoryQuantity <= 0;

  const handleAddPrimaryProduct = useCallback(async () => {
    if (!highlightedProduct) {
      toast.error(t("products.productNotFound"));
      return;
    }

    if (isPrimaryProductOutOfStock) {
      toast.error(t("products.productOutOfStock"));
      return;
    }

    if (isAddingToCart) {
      return;
    }

    setIsAddingToCart(true);

    try {
      await addToCart(highlightedProduct, 1);
    } finally {
      setIsAddingToCart(false);
    }
  }, [highlightedProduct, isPrimaryProductOutOfStock, addToCart, t, isAddingToCart]);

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

  const summaryHtml = mergedData?.short_description || highlightedProduct?.short_description || "";
  const discount = mergedData?.discount || 0;

  return (
    <div className="min-h-screen">
      <SectionBanner
        title={mergedData?.offer_name || "Offer Details"}
        subtitle="Exclusive Offer"
      />

      <div className="container px-12 md:px-5 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="top-4 self-start mt-20">
            <ProductPreview gallery={galleryImages} />
          </div>

          <div className="mt-8 md:mt-20">
            <OfferSummary
              offerData={mergedData || {}}
              priceRange={priceRange}
              productCount={offerProducts.length}
              summaryHtml={summaryHtml}
              discount={discount}
              onAddToCart={offerProducts.length > 0 ? handleAddPrimaryProduct : null}
              isAddingToCart={isAddingToCart}
              addToCartLabel={t("common.addToCart")}
              addToCartLoadingLabel={t("common.loading")}
              isAddToCartDisabled={isPrimaryProductOutOfStock}
              addToCartDisabledLabel={t("products.productOutOfStock")}
            />
          </div>
        </div>
      </div>

      <div className="bg-white">
        <NewsLetter />
      </div>
    </div>
  );
};

export default OfferDetails;
