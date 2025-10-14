

import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingCart, Heart, Share2, Shield, Truck } from "lucide-react";
import { useState, useCallback, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import axios from "axios";
import { useTranslation } from "react-i18next";

// Custom hook for cart operations
const useCart = () => {
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();

  const getAuthToken = useCallback(() => {
    try {
      const authUser = localStorage.getItem("auth_user");
      return authUser ? JSON.parse(authUser).token : null;
    } catch (error) {
      return null;
    }
  }, []);

  const addToCart = useCallback(async (product, quantity) => {
    if (!user) {
      openLoginModal();
      return false;
    }

    if (!product?.data?.id) {
      toast.error(t("products.productNotFound"));
      return false;
    }

    const token = getAuthToken();
    if (!token) {
      openLoginModal();
      return false;
    }

    try {
      // Check if product exists in cart
      const cartResponse = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/cart-items`,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (cartResponse.data.status && Array.isArray(cartResponse.data.data)) {
        const existingItem = cartResponse.data.data.find(
          item => item.product?.id === product.data.id
        );

        if (existingItem) {
          toast.error(t("cart.itemAlreadyInCart"));
          return false;
        }
      }

      // Add to cart
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/add-to-cart/product`,
        {
          product_id: product.data.id,
          quantity: quantity
        },
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (response.data.status) {
        toast.success(
          t("home.addedToCart", { name: product?.data?.product_name || t("products.productDetails"), quantity })
        );

        // Dispatch cart update event
        window.dispatchEvent(new Event('cartUpdated'));
        return true;
      } else {
        toast.error(response.data.message || t("home.addToCartFailed"));
        return false;
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      if (error.response?.status === 401) {
        toast.error(t("auth.loginFailed"));
        openLoginModal();
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(t("home.addToCartFailed"));
      }
      return false;
    }
  }, [user, openLoginModal, getAuthToken]);

  return { addToCart };
};

const ProductInfo = ({ product }) => {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const { addToCart } = useCart();
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();

  const data = product?.data || {};
  const inventory = data?.inventory || {};

  const quantityStorageKey = useMemo(() => {
    if (!data?.id) return null;
    const userKey = user?.id ? `user_${user.id}` : "guest";
    return `product_qty_${userKey}_${data.id}`;
  }, [data?.id, user?.id]);

  useEffect(() => {
    if (typeof data.is_wishlisted !== "undefined") {
      setIsWishlisted(Boolean(data.is_wishlisted));
    }
  }, [data.is_wishlisted]);

  useEffect(() => {
    if (!quantityStorageKey || typeof window === "undefined") return;
    try {
      const storedQty = localStorage.getItem(quantityStorageKey);
      if (storedQty) {
        const parsed = parseInt(storedQty, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          const maxQty = inventory?.quantity > 0 ? inventory.quantity : parsed;
          setQuantity(Math.min(parsed, maxQty));
          return;
        }
      }
      localStorage.setItem(quantityStorageKey, "1");
      setQuantity(1);
    } catch (error) {
      console.warn("ProductInfo - Failed to restore quantity from storage", error);
    }
  }, [quantityStorageKey, inventory?.quantity]);

  useEffect(() => {
    if (!quantityStorageKey || typeof window === "undefined") return;
    try {
      localStorage.setItem(quantityStorageKey, String(quantity));
    } catch (error) {
      console.warn("ProductInfo - Failed to persist quantity", error);
    }
  }, [quantity, quantityStorageKey]);

  // Memoized calculations
  const priceInfo = useMemo(() => {
    const regular = parseFloat(data.regular_price) || 0;
    const discount = parseFloat(data.discount_price) || regular;
    const hasDiscount = discount < regular;

    return {
      regular,
      discount,
      hasDiscount,
      totalRegular: (regular * quantity).toFixed(2),
      totalDiscount: (discount * quantity).toFixed(2)
    };
  }, [data.regular_price, data.discount_price, quantity]);

  const stockInfo = useMemo(() => {
    const quantity = inventory?.quantity || 0;
    const isOutOfStock = quantity <= 0;
    const isLowStock = quantity > 0 && quantity <= 10;

    return {
      quantity,
      isOutOfStock,
      isLowStock,
      status: isOutOfStock ? t("common.outOfStock") : isLowStock ? t("common.lowStock") : t("common.inStock"),
      statusColor: isOutOfStock ? "text-red-600" : isLowStock ? "text-orange-600" : "text-green-600"
    };
  }, [inventory]);

  const handleQuantityChange = useCallback((change) => {
    setQuantity(prev => {
      const next = Math.max(1, prev + change);
      if (inventory?.quantity && next > inventory.quantity) {
        toast.warning(t("products.onlyXItemsAvailable", { count: inventory.quantity }));
        return inventory.quantity;
      }
      return next;
    });
  }, [inventory?.quantity]);

  const handleAddToCart = useCallback(async () => {
    if (stockInfo.isOutOfStock) {
      toast.error(t("products.productOutOfStock"));
      return;
    }

    setIsAddingToCart(true);
    await addToCart(product, quantity);
    setIsAddingToCart(false);
  }, [product, quantity, stockInfo.isOutOfStock, addToCart]);

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.product_name,
          text: data.short_description,
          url: window.location.href,
        });
        toast.success(t("products.productShared"));
      } catch (error) {
        if (error.name !== 'AbortError') {
          toast.error(t("products.shareFailed"));
        }
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t("products.linkCopied"));
    }
  }, [data.product_name, data.short_description]);

  const handleWishlist = useCallback(async () => {
    if (isWishlistLoading) return;

    if (!user) {
      openLoginModal();
      return;
    }

    const productId = data?.id;
    if (!productId) {
      toast.error(t("products.productNotFound"));
      return;
    }

    setIsWishlistLoading(true);

    try {
      const formData = new FormData();
      formData.append("product_id", productId);

      const endpoint = isWishlisted ? "/wishlist-delete" : "/wishlist/create";

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}${endpoint}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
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
  }, [data?.id, isWishlisted, isWishlistLoading, openLoginModal, user]);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {data.product_name || "Product Name"}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleWishlist}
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

        {data.short_description && (
          <p className="text-lg text-gray-600 leading-relaxed">
            {data.short_description}
          </p>
        )}
      </div>

      {/* Price Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-4">
          {priceInfo.hasDiscount ? (
            <>
              <div className="text-3xl font-bold text-gray-900">
                KD {priceInfo.totalDiscount}
              </div>
              <div className="text-xl line-through text-gray-500">
                KD {priceInfo.totalRegular}
              </div>
              <div className="px-2 py-1 bg-red-100 text-red-800 text-sm font-medium rounded">
                {t("products.savePercent", { percent: ((priceInfo.regular - priceInfo.discount) / priceInfo.regular * 100).toFixed(0) })}
              </div>
            </>
          ) : (
            <div className="text-3xl font-bold text-gray-900">
              KD {priceInfo.totalRegular}
            </div>
          )}
        </div>

        {priceInfo.hasDiscount && (
          <div className="text-sm text-gray-600">
            {t("products.youSave", { amount: (priceInfo.regular - priceInfo.discount).toFixed(2) })}
          </div>
        )}
      </div>

      {/* Product Meta */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-gray-200">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{t("products.brand")}:</span>
            <span className="text-gray-700">{data.brand || "Alluredevine"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">{t("products.availability")}:</span>
            <span className={`font-medium ${stockInfo.statusColor}`}>
              {stockInfo.status}
              {stockInfo.isLowStock && ` (${t("products.onlyXLeft", { count: stockInfo.quantity })})`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-green-600">
            <Truck className="w-4 h-4" />
            <span className="text-sm">{t("products.freeShipping")}</span>
          </div>
        </div>
      </div>

      {/* Quantity & Add to Cart */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-gray-900">{t("common.quantity")}:</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="w-12 h-12 rounded-lg"
              onClick={() => handleQuantityChange(-1)}
              disabled={stockInfo.isOutOfStock}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="flex items-center justify-center w-12 h-12 text-lg font-semibold border border-gray-300 rounded-lg">
              {quantity}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-12 h-12 rounded-lg"
              onClick={() => handleQuantityChange(1)}
              disabled={stockInfo.isOutOfStock || quantity >= stockInfo.quantity}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {stockInfo.isLowStock && (
            <span className="text-sm text-orange-600">
              {t("products.onlyXItemsLeft", { count: stockInfo.quantity })}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart || stockInfo.isOutOfStock}
            className={`
      flex-1 max-w-52 h-14 text-lg font-semibold 
      flex items-center justify-center gap-2 
      bg-foreground text-white 
      rounded-none   transition-all duration-200
      hover:scale-[1.02] hover:bg-foreground/90
      active:scale-[0.98]
      disabled:bg-gray-300 disabled:cursor-not-allowed
    `}
          >
            {isAddingToCart ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t("common.loading")}</span>
              </div>
            ) : stockInfo.isOutOfStock ? (
              <span>{t("common.outOfStock")}</span>
            ) : (
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                <span>{t("common.addToCart")}</span>
              </div>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProductInfo;