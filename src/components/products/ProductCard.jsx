import axios from "axios";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import { useTranslation } from "react-i18next";

const ProductCard = ({ product, isWishlist = false, onWishlistChange }) => {
  const { t } = useTranslation();
  console.log("ProductCard Render:", product);
  const [isLoading, setIsLoading] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(isWishlist);
  const [isHovered, setIsHovered] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();

  // Sync with isWishlist prop
  useEffect(() => {
    setIsInWishlist(isWishlist);
  }, [isWishlist]);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    // If user is not authenticated, open login modal
    if (!user) {
      openLoginModal();
      return;
    }

    const newWishlistState = !isInWishlist;
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('product_id', product.id);

      let response;

      if (newWishlistState) {
        // Add to wishlist - POST request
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
        // Remove from wishlist - POST request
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

      // Only update state if API call was successful
      if (response.status === 200 || response.status === 201) {
        setIsInWishlist(newWishlistState);

        // Notify parent component for wishlist page to refetch
        if (onWishlistChange) {
          onWishlistChange(product.id, newWishlistState);
        }

        // Dispatch event to update navbar wishlist count
        window.dispatchEvent(new Event('wishlistUpdated'));

        // Only show toast if not handled by parent component
        if (!onWishlistChange) {
          toast.success(newWishlistState ? t("common.addToWishlist") : t("common.removeFromWishlist"));
        }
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
        toast.error(t(`common.tryAgain`));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAddingToCart) return;

    // If user is not authenticated, open login modal
    if (!user) {
      openLoginModal();
      return;
    }

    setIsAddingToCart(true);

    try {
      const formData = new FormData();
      formData.append('product_id', product.id);
      formData.append('quantity', '1');

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/add-to-cart/product`,
        formData,
        {
          headers: {
            "Authorization": `Bearer ${user.token}`,
            "Content-Type": "multipart/form-data",
          }
        }
      );

      if (response.status === 200 || response.status === 201) {
        toast.success(t("home.addedToCart", { name: product.product_name }));
        // Dispatch event to update navbar cart count
        window.dispatchEvent(new Event('cartUpdated'));
      } else {
        throw new Error(`API returned status: ${response.status}`);
      }

    } catch (error) {
      console.error("Error adding to cart:", error);

      if (error.response?.status === 401) {
        toast.error(t("auth.loginFailed"));
        openLoginModal();
      } else {
        toast.error(t("home.addToCartFailed"));
      }
    } finally {
      setIsAddingToCart(false);
    }
  };

  // Calculate discount percentage
  const hasDiscount = product.discount_price && product.discount_price !== product.regular_price;
  // Calculate the final price if discount exists
  let finalPrice = product.regular_price;
  if (hasDiscount) {
    // If discount_price is an amount to subtract
    finalPrice = product.regular_price - product.discount_price;
    // If discount_price is already the final price, comment out above and use:
    // finalPrice = product.discount_price;
  }
  const discountPercentage = hasDiscount
    ? Math.round(((product.regular_price - finalPrice) / product.regular_price) * 100)
    : 0;

  // Check if product is out of stock (quantity is zero)
  const isOutOfStock = product?.quantity === 0 || product?.stock === 0 || product?.inventory?.quantity === 0;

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
        <Link to={`/products/details?product-details&id=${product.id}`} className="block">
          {product.product_image ? (
            <img
              src={product.product_image}
              alt={product.product_name || t("products.productDetails")}
              className="h-[300px] w-[300px] object-contain mx-auto transition-all duration-700 ease-out group-hover:scale-110 group-hover:rotate-0"
              loading="lazy"
            />
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <div className="text-gray-400 text-center">
                <div className="w-20 h-20 mx-auto mb-3 border-2 border-gray-300 border-dashed rounded-xl flex items-center justify-center transition-all duration-300 group-hover:border-[#cfa54b] group-hover:scale-110">
                  <span className="text-3xl">📷</span>
                </div>
                <p className="text-sm font-medium">{t("errors.bannerLoadFailed")}</p>
              </div>
            </div>
          )}
        </Link>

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

        {/* Add to Cart Button - Appears on Hover */}
        <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 transition-all duration-500 ease-out z-30 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
          `}>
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

        {/* Hover Overlay Effect */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent transition-all duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'
          } pointer-events-none`} />
      </div>

      {/* Product Info */}
      <div className="relative bg-white p-5 border-t border-gray-100">
        <Link to={`/products/details?product-details&id=${product.id}`} className="block">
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
              <div className="relative">
                <p className="text-[18px] font-lato leading-[27px] text-gray-400 relative">
                  KWD {product.regular_price}
                </p>
                {/* Diagonal red strike: absolutely positioned and rotated */}
                <span className="absolute left-0 right-0 top-1/2 transform -translate-y-1/2 rotate-[-10deg] bg-red-500 h-[2px] block origin-center" aria-hidden="true" />
              </div>
            </>
          ) : (
            <p className="text-[24px] font-lato leading-[32px] text-[#cfa54b] font-bold transition-all duration-300 group-hover:scale-110 origin-left">
              KWD {product.regular_price}
            </p>
          )}
        </div>

        {/* Stock Status Indicator removed as requested */}
      </div>

      {/* Animated Border Glow Effect and Corner Accent removed as requested */}
    </div>
  );
};

export default ProductCard;