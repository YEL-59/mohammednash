import { Button } from "@/components/ui/button"
import { Minus, Plus, Trash2, X, ShoppingCart } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import { Link, useNavigate } from "react-router-dom"
import useFetch from "@/hooks/use-fetch"
import axios from "axios"
import { useAuth } from "@/context/AuthContext"
import { useLoginModal } from "@/context/LoginModalContext"
import Loader from "../reusable/Loader"
import { useTranslation } from "react-i18next"

const CartTable = ({ onProductSelect }) => {
  const { t } = useTranslation();
  const [cartItems, setCartItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [offerImages, setOfferImages] = useState({});
  const navigate = useNavigate()
  const { user } = useAuth()
  const { openLoginModal } = useLoginModal()

  const getQuantityStorageKey = useCallback((productId) => {
    if (!productId) return null
    const userKey = user?.id ? `user_${user.id}` : "guest"
    return `product_qty_${userKey}_${productId}`
  }, [user?.id])

  const getStoredQuantity = useCallback((productId) => {
    if (typeof window === "undefined") return null
    const key = getQuantityStorageKey(productId)
    if (!key) return null
    try {
      const stored = localStorage.getItem(key)
      if (!stored) return null
      const parsed = parseInt(stored, 10)
      return Number.isNaN(parsed) || parsed <= 0 ? null : parsed
    } catch (error) {
      console.warn("CartTable - Failed to read stored quantity", error)
      return null
    }
  }, [getQuantityStorageKey])

  const persistQuantity = useCallback((productId, qty) => {
    if (typeof window === "undefined") return
    const key = getQuantityStorageKey(productId)
    if (!key) return
    try {
      localStorage.setItem(key, String(qty))
    } catch (error) {
      console.warn("CartTable - Failed to persist quantity", error)
    }
  }, [getQuantityStorageKey])

  const clearStoredQuantity = useCallback((productId) => {
    if (typeof window === "undefined") return
    const key = getQuantityStorageKey(productId)
    if (!key) return
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.warn("CartTable - Failed to clear quantity", error)
    }
  }, [getQuantityStorageKey])

  const applyStoredQuantities = useCallback((items = []) => {
    return items.map(item => {
      const storedQty = getStoredQuantity(item.product?.id)
      const quantity = storedQty ?? item.quantity ?? 1
      return {
        ...item,
        quantity
      }
    })
  }, [getStoredQuantity])

  // Fetch offer images
  const fetchOfferImages = useCallback(async (offerIds) => {
    try {
      const token = getAuthToken();
      const offersData = {};

      for (const offerId of offerIds) {
        try {
          const response = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL}/get-offers-details/${offerId}`,
            {
              headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
              }
            }
          );

          if (response.data?.status && response.data?.data?.image) {
            offersData[offerId] = response.data.data.image;
          }
        } catch (error) {
          console.error(`Error fetching offer ${offerId}:`, error);
        }
      }

      setOfferImages(offersData);
    } catch (error) {
      console.error('Error fetching offer images:', error);
    }
  }, []);

  // Get image URL based on item type
  const getImageUrl = useCallback((item) => {
    if (item.p_type === "offer") {
      // First try to get from offerImages state
      if (offerImages[item.product_id]) {
        return offerImages[item.product_id];
      }
      // Fallback to product image
      return item.product?.product_image || "/placeholder.svg";
    }
    // Regular product
    return item.product?.product_image || "/placeholder.svg";
  }, [offerImages]);

  useEffect(() => {
    if (user) {
      loadCartData()
    } else {
      setCartItems([])
      setIsLoading(false)
    }
  }, [user])

  const { data: deliveryData, loading: deliveryLoading, error: deliveryError } = useFetch("/get-delivery-charge")

  useEffect(() => {
    if (cartItems.length > 0 && onProductSelect) {
      onProductSelect(cartItems[0].product.id)
    }
  }, [cartItems, onProductSelect])

  const getAuthToken = () => {
    try {
      const authUser = localStorage.getItem("auth_user")
      return authUser ? JSON.parse(authUser).token : null
    } catch (error) {
      return null
    }
  }

  const loadCartData = async () => {
    if (!user) {
      setCartItems([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const token = getAuthToken()

      if (!token) {
        toast.error(t("cart.pleaseLogin", "Please login to view your cart"))
        setCartItems([])
        return
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/cart-items`,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      )

      if (response.data.status && Array.isArray(response.data.data)) {
        const items = applyStoredQuantities(response.data.data)
        setCartItems(items)

        // Fetch offer images for offer items
        const offerIds = items
          .filter(item => item.p_type === "offer")
          .map(item => item.product_id)
          .filter(Boolean);

        if (offerIds.length > 0) {
          fetchOfferImages(offerIds);
        }
      } else {
        setCartItems([])
      }
    } catch (error) {
      console.error('Error loading cart data:', error)
      if (error.response?.status === 401) {
        toast.error(t("cart.sessionExpired", "Session expired. Please login again."))
      } else {
        toast.error(t("cart.failedToLoad", "Failed to load cart data"))
      }
      setCartItems([])
    } finally {
      setIsLoading(false)
    }
  }

  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;
    setCartItems(prevItems =>
      prevItems.map(item => {
        if (item.id !== cartItemId) return item
        if (item.product?.id) {
          persistQuantity(item.product.id, newQuantity)
        }
        return { ...item, quantity: newQuantity }
      })
    );
    toast.success(t("cart.quantityUpdated", "Quantity updated successfully"));
  }

  const removeItem = async (cartItemId) => {
    console.log("Deleting cart item with ID:", cartItemId);
    try {
      const token = getAuthToken()
      if (!token) {
        toast.error(t("cart.pleaseLoginRemove", "Please login to remove items"))
        return
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/delete-cart`,
        {
          id: cartItemId
        },
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      console.log("Delete response:", response.data);

      if (response.data.status) {
        // Remove item from local state using cartItemId
        setCartItems(prevItems => prevItems.filter(item => item.id !== cartItemId))
        if (itemToDelete?.product?.id) {
          clearStoredQuantity(itemToDelete.product.id)
        }
        toast.success(t("cart.itemRemoved", "Item removed from cart"))
        setShowDeleteModal(false)
        setItemToDelete(null)

        // Dispatch cart update event to update navbar cart count
        setTimeout(() => {
          window.dispatchEvent(new Event('cartUpdated'))
        }, 100)
      } else {
        toast.error(response.data.message || t("cart.failedToRemove", "Failed to remove item"))
      }
    } catch (error) {
      console.error('Error removing item:', error)
      if (error.response?.status === 401) {
        toast.error(t("cart.sessionExpired", "Session expired. Please login again."))
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error(t("cart.failedToRemove", "Failed to remove item"))
      }
    }
  }

  const handleDeleteClick = (item) => {
    setItemToDelete(item)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = () => {
    if (itemToDelete) {
      removeItem(itemToDelete.id)
    }
  }

  const handleCancelDelete = () => {
    setShowDeleteModal(false)
    setItemToDelete(null)
  }

  const handleProductClick = (productId) => {
    if (onProductSelect) {
      onProductSelect(productId)
    }
  }

  // Calculate totals with proper parsing and fallbacks
  const subtotal = cartItems.reduce((total, item) => {
    const price = parseFloat(item.product?.discount_price || item.product?.regular_price || 0)
    const quantity = parseInt(item.quantity || 1)
    return total + (price * quantity)
  }, 0)

  const deliveryCharge = subtotal > 0 ? (parseFloat(deliveryData?.data?.delivery_charge) || 0) : 0
  const total = subtotal + deliveryCharge

  // Helper function to calculate item total
  const calculateItemTotal = (item) => {
    const price = parseFloat(item.product?.discount_price || item.product?.regular_price || 0)
    const quantity = parseInt(item.quantity || 1)
    return (price * quantity).toFixed(2)
  }

  // Helper function to get item price
  const getItemPrice = (item) => {
    return parseFloat(item.product?.discount_price || item.product?.regular_price || 0).toFixed(2)
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error(t("cart.cartEmpty", "Your cart is empty"))
      return
    }

    if (!user) {
      toast.error(t("cart.pleaseLoginCheckout", "Please login to proceed to checkout"))
      return
    }

    const checkoutData = {
      items: cartItems.map(item => ({
        product_id: item.product?.id,
        product_name: item.product?.product_name,
        product_image: getImageUrl(item),
        regular_price: item.product?.regular_price,
        discount_price: item.product?.discount_price,
        quantity: (getStoredQuantity(item.product?.id) ?? item.quantity) || 1,
        p_type: item.p_type
      })),
      subtotal,
      deliveryCharge,
      total
    }
    localStorage.setItem('checkout_data', JSON.stringify(checkoutData))
    navigate('/checkout')
  }

  if (!user) {
    return (
      <div className="mt-[120px] p-8 font-inter min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="relative mb-8">
            <div className="w-32 h-32 mx-auto flex items-center justify-center">
              <ShoppingCart
                className="w-24 h-24 text-gray-400 animate-bounce"
                strokeWidth={1}
              />
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-gray-800">{t("cart.pleaseLoginTitle", "Please Login")}</h2>
            <p className="text-gray-600 text-lg">
              {t("cart.loginRequired", "You need to be logged in to view your cart.")}
            </p>
          </div>
          <div className="mt-8">
            <button
              onClick={openLoginModal}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-900 to-gray-700 hover:from-gray-800 hover:to-gray-800 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group"
            >
              {t("cart.loginToContinue", "Login to Continue")}
              <span className="ml-1 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <Loader />
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="mt-[120px] p-8 font-inter min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="relative mb-8">
            <div className="w-32 h-32 mx-auto flex items-center justify-center">
              <ShoppingCart
                className="w-24 h-24 text-gray-400 animate-bounce"
                strokeWidth={1}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-gray-800 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              {t("cart.cartEmptyTitle", "Your cart is empty")}
            </h2>
            <p className="text-gray-600 text-lg animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              {t("cart.cartEmptyMessage", "Looks like you haven't added anything to your cart yet.")}
            </p>
          </div>

          <div className="mt-8 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-900 to-gray-700 hover:from-gray-800 hover:to-gray-800 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group"
            >
              <ShoppingCart className="w-5 h-5 group-hover:animate-bounce" />
              {t("cart.startShopping", "Start Shopping")}
              <span className="ml-1 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </Link>
          </div>

          <style>{`
            @keyframes fade-in-up {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes float {
              0%, 100% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-20px);
              }
            }
            
            .animate-fade-in-up {
              animation: fade-in-up 0.8s ease-out forwards;
              opacity: 0;
            }
            
            .animate-float {
              animation: float 3s ease-in-out infinite;
            }
          `}</style>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="container">
        <div className="p-3 md:p-[30px] mt-[120px] border shadow-md">
          <div className="bg-white ">
            {/* Table for md and up */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full table-auto border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 font-inter text-heading text-base">
                    <th className="text-center py-3 pl-3 md:pl-6 w-24 md:w-32">{t("cart.image", "Image")}</th>
                    <th className="text-left py-3 px-2 md:px-6">{t("cart.productName", "Product Name")}</th>
                    <th className="text-left py-3 px-2 md:px-6 w-24 md:w-32">{t("cart.price", "Price")}</th>
                    <th className="text-center py-3 px-2 md:px-6 w-32">{t("cart.quantity", "Quantity")}</th>
                    <th className="text-center py-3 px-2 md:px-6 w-24 md:w-32">{t("cart.total", "Total")}</th>
                    <th className="text-center py-3 px-2 md:px-6 w-20 md:w-28">{t("cart.action", "Action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item) => (
                    console.log(item),
                    <tr
                      key={item.id}
                      className="border-b border-gray-100 font-inter text-heading text-sm"
                    >
                      <td className="py-3 pl-3 md:pl-6">
                        <div className="relative">
                          <img
                            src={getImageUrl(item)}
                            alt={item.product?.product_name}
                            className="w-20 h-20 md:w-28 md:h-24 object-cover rounded border bg-gray-400"
                          />
                          {item.p_type === "offer" && (
                            <div className="absolute top-1 left-1 bg-primary text-white px-2 py-1 rounded text-xs font-medium">
                              {t("cart.offer")}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2 md:px-6">
                        <div>
                          <div
                            className="font-medium text-heading text-sm md:text-base leading-6 cursor-pointer hover:text-blue-600 hover:underline"
                            onClick={() => handleProductClick(item.product?.id)}
                          >
                            {item.offer_name ? item.offer_name : item.product.product_name}
                            {item.p_type === "offer" && (
                              <span className="inline-block mx-2 bg-primary text-white px-2 py-1 rounded text-xs font-medium">
                                {t("cart.offer")}
                              </span>
                            )}
                          </div>
                          <div className="text-xs md:text-sm text-gray-500">Brand: Allurdevine</div>
                        </div>
                      </td>
                      <td className="py-3 px-2 md:px-6 text-heading text-sm md:text-base leading-6 text-nowrap">
                        KWD {getItemPrice(item)}
                      </td>
                      <td className="py-3 px-2 md:px-6 text-center">
                        <div className="flex items-center gap-2 md:gap-4 justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="bg-[#E5E5E5] h-10 w-10 md:h-[50px] md:w-[50px] rounded-[8px] p-0"
                            onClick={() => updateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                          >
                            <Minus className="h-4 w-4 md:h-[13px] md:w-[13px]" />
                          </Button>
                          <span className="flex items-center justify-center h-10 w-10 md:h-[50px] md:w-[50px] text-center text-sm md:text-lg font-inter font-medium bg-white rounded-[8px] border border-[#E5E5E5]">
                            {item.quantity || 1}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="bg-[#E5E5E5] h-10 w-10 md:h-[50px] md:w-[50px] rounded-[8px] p-0"
                            onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                          >
                            <Plus className="h-4 w-4 md:h-[13px] md:w-[13px]" />
                          </Button>
                        </div>
                      </td>
                      <td className="py-3 px-2 md:px-6 text-center text-heading font-medium text-nowrap text-sm md:text-base">
                        KWD {calculateItemTotal(item)}
                      </td>
                      <td className="py-3 px-2 md:px-6 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-0 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded"
                          onClick={() => handleDeleteClick(item)}
                          aria-label={`Remove ${item.product?.product_name} from cart`}
                        >
                          <Trash2 size={20} className="h-6 w-6 md:h-10 md:w-10" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards for small screens */}
            <div className="md:hidden space-y-4 p-4">
              {cartItems.map(item => (
                <div key={item.id} className="border rounded-md p-4 bg-white shadow relative">
                  {item.p_type === "offer" && (
                    <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium z-10">
                      {t("cart.offer")}
                    </div>
                  )}
                  <div className="flex gap-4">
                    <img
                      src={getImageUrl(item)}
                      alt={item.product?.product_name}
                      className="w-24 h-24 object-cover rounded border bg-gray-400 flex-shrink-0"
                    />
                    <div className="flex flex-col flex-grow">
                      <div
                        className="font-semibold text-lg cursor-pointer hover:text-blue-600 hover:underline"
                        onClick={() => handleProductClick(item.product?.id)}
                      >
                        {item.product?.product_name}
                        {item.p_type === "offer" && (
                          <span className="inline-block ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                            {t("cart.offer")}
                          </span>
                        )}
                      </div>
                      <div className="text-gray-500 text-sm mb-2">Code: {item.product?.product_code}</div>
                      <div className="text-heading font-medium mb-2">KWD {getItemPrice(item)}</div>
                      <div className="flex items-center gap-3 mb-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="bg-[#E5E5E5] h-8 w-8 rounded"
                          onClick={() => updateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity || 1}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="bg-[#E5E5E5] h-8 w-8 rounded"
                          onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="font-semibold text-heading mb-2">
                        Total: KWD {calculateItemTotal(item)}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-500 text-red-500 hover:bg-red-50 w-full"
                        onClick={() => handleDeleteClick(item)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary Section */}
        <div className="mt-8 max-w-md md:max-w-lg lg:max-w-xl ml-auto shadow-md border">
          <div className="bg-white rounded-md">
            <div className="bg-white p-6 font-inter ">
              <h2 className="text-2xl md:text-3xl font-medium text-heading mb-6 text-center">{t("cart.orderSummary", "Order Summary")}</h2>

              <div className="space-y-4 mb-6 text-base md:text-lg">
                <div className="flex justify-between items-center">
                  <span className="text-heading">{t("cart.priceLabel", "Price")}</span>
                  <span className="font-medium">KWD {subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-heading">{t("cart.deliveryCharge", "Delivery Charge")}</span>
                  <span className="font-medium">KWD {deliveryCharge.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-heading">{t("cart.subtotal", "Subtotal")}</span>
                  <span className="font-medium">KWD {subtotal.toFixed(2)}</span>
                </div>

                <hr className="border-gray-200" />

                <div className="flex justify-between items-center text-lg md:text-xl">
                  <span className="font-medium">{t("cart.total", "Total")}</span>
                  <span className="font-bold">KWD {total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  className="w-full bg-black hover:bg-gray-800 text-white py-4 text-lg font-medium rounded"
                  onClick={handleCheckout}
                >
                  {t("cart.checkout", "Checkout")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-white/90 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-heading">{t("cart.confirmDelete", "Confirm Delete")}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelDelete}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                {t("cart.confirmDeleteMessage", "Are you sure you want to remove this item from your cart?")}
              </p>

              {itemToDelete && (
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded border">
                  <img
                    src={getImageUrl(itemToDelete)}
                    alt={itemToDelete.product?.product_name}
                    className="w-12 h-12 object-cover rounded border bg-gray-400"
                  />
                  <div>
                    <div className="font-medium text-sm">
                      {itemToDelete.product?.product_name}
                      {itemToDelete.p_type === "offer" && (
                        <span className="inline-block ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                          {t("cart.offer")}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      Qty: {itemToDelete.quantity || 1} × KWD {getItemPrice(itemToDelete)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleCancelDelete}
                className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                {t("cart.cancel", "Cancel")}
              </Button>
              <Button
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
              >
                {t("cart.yesRemove", "Yes, Remove")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CartTable