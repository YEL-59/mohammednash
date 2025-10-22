import { useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import { useTranslation } from "react-i18next";

const extractProductMeta = (product) => {
  if (!product) {
    return { id: null, name: "", type: null };
  }

  if (product.data && typeof product.data === "object") {
    return {
      id: product.data.id ?? null,
      name: product.data.product_name || product.data.name || "",
      type: product.data.p_type || product.data.type || null,
    };
  }

  if (product.product && typeof product.product === "object") {
    return {
      id: product.product.id ?? product.product.product_id ?? null,
      name: product.product.product_name || product.product.name || "",
      type: product.product.p_type || product.product.type || product.p_type || null,
    };
  }

  return {
    id: product.id ?? product.product_id ?? null,
    name: product.product_name || product.name || product.title || "",
    type: product.p_type || product.type || null,
  };
};

const useCartActions = () => {
  const { user } = useAuth();
  const { openLoginModal } = useLoginModal();
  const { t } = useTranslation();

  const getAuthToken = useCallback(() => {
    try {
      const authUser = localStorage.getItem("auth_user");
      return authUser ? JSON.parse(authUser).token : null;
    } catch (error) {
      return null;
    }
  }, []);

  const addToCart = useCallback(async (product, quantity = 1, options = {}) => {
    const { productType: optionProductType } = options;

    if (!user) {
      openLoginModal();
      return false;
    }

    const meta = extractProductMeta(product);
    const metaId = meta.id != null ? String(meta.id) : null;
    const normalizedOptionType = optionProductType ? String(optionProductType).toLowerCase() : null;
    const normalizedMetaType = meta.type ? String(meta.type).toLowerCase() : null;
    // Default to "product" unless the caller or payload explicitly flags another cart item type (e.g. offer bundles)
    const targetType = normalizedOptionType || normalizedMetaType || "product";

    if (!metaId) {
      toast.error(t("products.productNotFound"));
      return false;
    }

    const token = getAuthToken();
    if (!token) {
      openLoginModal();
      return false;
    }

    try {
      const cartResponse = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/cart-items`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (cartResponse.data.status && Array.isArray(cartResponse.data.data)) {
        const exists = cartResponse.data.data.find((item) => {
          const itemId = item.product?.id ?? item.product_id ?? null;
          if (itemId == null) {
            return false;
          }

          const normalizedItemId = String(itemId);
          if (normalizedItemId !== metaId) {
            return false;
          }

          const itemType = item.p_type ? String(item.p_type).toLowerCase() : "product";
          return itemType === targetType;
        });

        if (exists) {
          toast.error(t("cart.itemAlreadyInCart"));
          return false;
        }
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/add-to-cart/product`,
        {
          product_id: meta.id,
          quantity,
          ...(targetType !== "product" ? { p_type: targetType } : {}),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.data.status) {
        toast.success(
          t("home.addedToCart", {
            name: meta.name || t("products.productDetails"),
            quantity,
          }),
        );

        window.dispatchEvent(new Event("cartUpdated"));
        return true;
      }

      toast.error(response.data.message || t("home.addToCartFailed"));
      return false;
    } catch (error) {
      console.error("Error adding to cart", error);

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
  }, [user, openLoginModal, getAuthToken, t]);

  return { addToCart };
};

export default useCartActions;
