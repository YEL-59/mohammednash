

import { motion, AnimatePresence } from "framer-motion";
import { Heart, MoveRight, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import Title from "../reusable/Title";
import useFetch from "@/hooks/use-fetch";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import SwiperCarousel from "../reusable/SwiperCarousel";
import { useTranslation } from "react-i18next";
import useCartActions from "@/hooks/use-cart-actions";
import Loader from "../reusable/Loader";

const CARDS_TO_SHOW = 4;

export default function FeatureProduct() {
  const { data: products } = useFetch("/get-featured-products");
  const featuredProducts = products?.data || [];
  const [start, setStart] = useState(0);
  const [direction, setDirection] = useState(0);
  const [wishlistIds, setWishlistIds] = useState([]);
  const { user } = useAuth();
  const { t } = useTranslation();

  // Looping carousel logic
  const total = featuredProducts.length;
  const visibleCards = [];
  if (total > 0) {
    const cardsToRender = Math.min(CARDS_TO_SHOW, total);
    for (let i = 0; i < cardsToRender; i++) {
      const idx = (start + i) % total;
      const product = featuredProducts[idx];
      if (product) {
        visibleCards.push(product);
      }
    }
  }

  // Arrow controls with direction tracking
  const handlePrev = () => {
    if (total === 0) return;
    setDirection(1); // left direction
    setStart((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total === 0) return;
    setDirection(0); // right direction
    setStart((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setDirection(0); // auto scroll always goes right
      setStart((prev) => (prev + 1) % total);
    }, 2500);
    return () => clearInterval(timer);
  }, [total]);

  // Fetch wishlist when user changes
  useEffect(() => {
    if (user) {
      const fetchWishlist = async () => {
        try {
          const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/wishlist`, {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          });
          console.log("FeaturedProduct - Wishlist API response:", res.data);
          const ids = res.data.data.map((p) => p.product_id || p.id);
          console.log("FeaturedProduct - Extracted wishlist IDs:", ids);
          setWishlistIds(ids);
        } catch (error) {
          console.log("FeaturedProduct - Wishlist fetch error:", error);
          setWishlistIds([]);
        }
      };
      fetchWishlist();

      // Listen for wishlist updates
      const handleWishlistUpdate = () => {
        fetchWishlist();
      };

      window.addEventListener("wishlistUpdated", handleWishlistUpdate);

      return () => {
        window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
      };
    } else {
      setWishlistIds([]);
    }
  }, [user]);

  const handleWishlistChange = useCallback((productId, isInWishlist) => {
    setWishlistIds((prev) => {
      if (isInWishlist) {
        if (prev.includes(productId)) return prev;
        return [...prev, productId];
      }
      return prev.filter((id) => id !== productId);
    });
  }, []);

  // Animation variants for smooth card transitions
  const cardVariants = {
    enter: (direction) => ({
      x: direction === 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction) => ({
      x: direction === 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9,
    }),
  };

  return (
    <>
      <div className="container mx-auto px-4 !p-0 overflow-x-hidden">
        {/* Title section centered */}
        <div className="hidden lg:flex flex-col items-center justify-center pt-10 mb-2 text-center w-full">
          <Title title={t("home.featured")} subtitle={t("home.products")} />
          <p className="text-sm md:text-lg text-muted-foreground max-w-2xl my-2.5">
            {t("home.featuredProductsDescription")}
          </p>
        </div>

        {/* Desktop Cards with Directional Animation */}
        <div className="hidden lg:block relative overflow-hidden">
          <div className="grid grid-cols-4 gap-6 pt-2 my-16">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              {visibleCards.map(
                (product, index) =>
                  product && (
                    <motion.div
                      key={`${product.id}-${start}-${index}`}
                      custom={direction}
                      variants={cardVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { type: "spring", stiffness: 300, damping: 30 },
                        opacity: { duration: 0.3 },
                        scale: { duration: 0.3 }
                      }}
                      layout
                    >
                      <ProductCard
                        product={product}
                        isWishlist={wishlistIds.includes(product.id)}
                        onWishlistChange={handleWishlistChange}
                      />
                    </motion.div>
                  )
              )}
            </AnimatePresence>
          </div>

          {/* Navigation Chevrons - Bottom Right (matching AvailableOffers style) */}
          {featuredProducts.length > CARDS_TO_SHOW && (
            <div className="absolute bottom-6 right-6 flex gap-3 z-10">
              <button
                type="button"
                onClick={handlePrev}
                disabled={total <= 1}
                className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
                aria-label="Previous products"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={total <= 1}
                className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
                aria-label="Next products"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* View All Button bottom center */}
          <div className="flex justify-center mt-2 mb-4">
            <Link to="/products" className="text-[16px] flex items-center gap-2 md:text-[20px] font-medium text-accent bg-accent-foreground px-6 py-1.5 font-kaiseiHarunoUmi cursor-pointer hover:bg-accent-foreground/80">
              {t("common.viewAll")} <span className="inline-block items-center"><MoveRight /></span>
            </Link>
          </div>
        </div>

        {/* Mobile Swiper */}
        <div className="lg:hidden">
          <div className="flex flex-col items-center justify-center pt-10 mb-4 text-center w-full">
            <Title title={t("home.featured")} subtitle={t("home.products")} />
            <p className="text-sm text-muted-foreground max-w-xl mt-2">
              {t("home.featuredProductsDescription")}
            </p>
          </div>

          {featuredProducts && featuredProducts.length > 0 ? (
            <SwiperCarousel
              key={`featured-products-${featuredProducts.length}-${t("home.featured")}`}
              title="Featured"
              subtitle="Product"
              items={featuredProducts}
              slidesPerView={1}
              viewAllLink="/products"
              showHeader={false}
              renderSlide={(product) =>
                product ? (
                  <ProductCard
                    product={product}
                    isMobile
                    isWishlist={wishlistIds.includes(product.id)}
                    onWishlistChange={handleWishlistChange}
                  />
                ) : null
              }
            />
          ) : (
            <Loader />
          )}
        </div>
        <hr className="border-[#f1efef] mb-10" />
      </div>
    </>
  );
}

function ProductCard({ product, isMobile = false, isWishlist = false, onWishlistChange }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { t } = useTranslation();
  const { addToCart } = useCartActions();

  // Out of stock logic (same as ProductCard)
  const isOutOfStock = product?.quantity === 0 || product?.stock === 0 || product?.inventory?.quantity === 0;

  // Add to cart logic (same as ProductCard)
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAddingToCart || isOutOfStock) return;

    setIsAddingToCart(true);
    try {
      await addToCart(product, 1);
    } finally {
      setIsAddingToCart(false);
    }
  };
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(isWishlist);
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();

  // Sync with isWishlist prop
  useEffect(() => {
    setIsInWishlist(isWishlist);
  }, [isWishlist]);

  // Discount logic (same as ProductCard)
  const hasDiscount = product.discount_price && product.discount_price !== product.regular_price;
  let finalPrice = product.regular_price;
  if (hasDiscount) {
    finalPrice = product.regular_price - product.discount_price;
    // If discount_price is already the final price, comment out above and use:
    // finalPrice = product.discount_price;
  }
  const discountPercentage = hasDiscount
    ? Math.round(((product.regular_price - finalPrice) / product.regular_price) * 100)
    : 0;

  // --- Image carousel logic ---
  const images = Array.isArray(product.product_images) && product.product_images.length > 0
    ? product.product_images
    : [product.product_image];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length < 2) return;
    const timer = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % images.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [images]);

  const imageUrl =
    images[currentIndex] && images[currentIndex].startsWith("http")
      ? images[currentIndex]
      : `${import.meta.env.VITE_API_BASE_URL}${images[currentIndex] || ""}`;

  const handleWishlistToggle = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isLoading) return;
    if (!user) {
      openLoginModal();
      return;
    }

    console.log("FeaturedProduct - Toggling wishlist for product:", product.id, "Current state:", isInWishlist);

    const newWishlistState = !isInWishlist;
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('product_id', product.id);
      console.log("FeaturedProduct - Sending product_id:", product.id, "New state:", newWishlistState);

      let response;
      if (newWishlistState) {
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/wishlist/create`,
          formData,
          {
            headers: {
              "Authorization": `Bearer ${user.token}`,
              "Content-Type": "multipart/form-data",
            }
          }
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/wishlist-delete`,
          formData,
          {
            headers: {
              "Authorization": `Bearer ${user.token}`,
              "Content-Type": "multipart/form-data",
            }
          }
        );
      }
      if (response.status === 200 || response.status === 201) {
        setIsInWishlist(newWishlistState);

        console.log("FeaturedProduct - API success, calling onWishlistChange with:", product.id, newWishlistState);

        // Notify parent component
        if (onWishlistChange) {
          onWishlistChange(product.id, newWishlistState);
        }

        window.dispatchEvent(new Event('wishlistUpdated'));
        toast.success(newWishlistState ? t("wishlist.productAddedToWishlist") : t("wishlist.productRemoved"));
      } else {
        throw new Error(`API returned status: ${response.status}`);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error(t("wishlist.pleaseLoginAgain"));
        openLoginModal();
      } else {
        toast.error(t("wishlist.failedToRemoveProduct"));
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Image transition variants
  const imageVariants = {
    enter: {
      opacity: 0,
      scale: 1.1,
    },
    center: {
      opacity: 1,
      scale: 1,
    },
    exit: {
      opacity: 0,
      scale: 0.9,
    },
  };

  return (
    <div
      className="group relative block overflow-hidden bg-white border-none transition-all duration-500 hover:shadow-2xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold z-20 shadow-lg animate-pulse">
          {discountPercentage}% OFF
        </div>
      )}

      {/* Product Image Container */}
      <div className="relative px-10 md:h-auto py-12 bg-gradient-to-br from-gray-50 to-gray-100/60 overflow-hidden">
        <Link to={`/products/${product.id}`} className="block">
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={product?.product_name || "Product"}
              className="h-[300px] w-[300px] object-contain mx-auto transition-all duration-700 ease-out group-hover:scale-110 group-hover:rotate-0"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <div className="text-gray-400 text-center">
                <div className="w-20 h-20 mx-auto mb-3 border-2 border-gray-300 border-dashed rounded-xl flex items-center justify-center transition-all duration-300 group-hover:border-[#cfa54b] group-hover:scale-110">
                  <span className="text-3xl">📷</span>
                </div>
                <p className="text-sm font-medium">{t("products.noImageAvailable")}</p>
              </div>
            </div>
          )}
        </Link>

        {/* Add to Cart Button - Show at bottom of image area on hover */}
        <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 transition-all duration-500 ease-out z-30 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || isOutOfStock}
            className="bg-gradient-to-r from-[#cfa54b] to-[#d4ad5a] hover:from-[#b8943f] hover:to-[#cfa54b] text-white px-8 py-3.5 rounded-full shadow-xl font-bold flex items-center gap-3 transition-all duration-300 hover:scale-110 hover:shadow-2xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border border-[#b8943f]/20"
          >
            {isAddingToCart ? (
              <>
                <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                <span className="text-sm tracking-wide">{t("common.loading")}</span>
              </>
            ) : isOutOfStock ? (
              <>
                <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                <span className="text-sm tracking-wide">{t("common.outOfStock")}</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                <span className="text-sm tracking-wide">{t("common.addToCart")}</span>
              </>
            )}
          </button>
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          disabled={isLoading}
          className={`absolute top-4 right-4 p-3 rounded-full shadow-lg border backdrop-blur-sm transition-all duration-500 z-20 ${isInWishlist
            ? 'bg-white/95 border-red-300 opacity-100 scale-100'
            : 'bg-white/90 border-gray-200 opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-75'
            } ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:shadow-2xl hover:scale-110 active:scale-95'}`}
          aria-label={isInWishlist ? t("common.removeFromWishlist") : t("common.addToWishlist")}
        >
          <Heart
            className={`h-5 w-5 transition-all duration-500 ${isInWishlist
              ? 'text-red-500 fill-red-500 scale-110'
              : 'text-gray-600 hover:text-red-500'
              } ${isLoading ? 'animate-pulse' : ''}`}
          />
        </button>

        {/* Hover Overlay Effect */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent transition-all duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'} pointer-events-none`} />
      </div>

      {/* Product Info */}
      <div className="relative bg-white p-5 border-t border-gray-100">
        <Link to={`/products/${product.id}`} className="block">
          <h3 className="text-[19px] font-lato leading-[28px] text-gray-800 group-hover:text-[#cfa54b] transition-all duration-300 cursor-pointer line-clamp-2 font-semibold mb-3 group-hover:translate-x-1">
            {product.product_name}
          </h3>
        </Link>

        <div className="flex items-center gap-3">
          {hasDiscount ? (
            <>
              <p className="text-[24px] font-lato leading-[32px] text-[#cfa54b] font-bold transition-all duration-300 group-hover:scale-110 origin-left">
                KWD {finalPrice}
              </p>
              <p className="text-[18px] font-lato leading-[27px] text-gray-400 line-through relative">
                KWD {product.regular_price}
                <span className="absolute inset-0 border-b-2 border-red-400 transform rotate-[-8deg]" />
              </p>
            </>
          ) : (
            <p className="text-[24px] font-lato leading-[32px] text-[#cfa54b] font-bold transition-all duration-300 group-hover:scale-110 origin-left">
              KWD {product.regular_price || "0.00"}
            </p>
          )}
        </div>

        {/* Stock Status Indicator removed as requested */}
      </div>

      {/* Animated Border Glow Effect and Corner Accent removed as requested */}
    </div>
  );
}