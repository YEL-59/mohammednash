

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tag, CheckCircle, XCircle } from "lucide-react";
import SectionBanner from "@/components/reusable/SectionBanner";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axiosInstance from "@/lib/axiosInstance";
import { useAuth } from "@/context/AuthContext";

import Loader from "@/components/reusable/Loader";
import SuccessModal from "./components/SuccessModal";


const CheckoutForm = () => {
  const [checkoutData, setCheckoutData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [availablePromo, setAvailablePromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    townCity: "",
    state: "",
    zipCode: ""
  });
  const [formErrors, setFormErrors] = useState({});
  const [saveDetails, setSaveDetails] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [recentOrder, setRecentOrder] = useState(null);
  const router = useRouter();
  const { user } = useAuth();

  const isResponseSuccessful = (response) => {
    const payload = response?.data;
    if (!payload) return false;

    const { status, success, statusCode, status_code, message } = payload;

    if (typeof status === "boolean") return status;
    if (typeof status === "number") return status === 1 || status === 200;
    if (typeof status === "string") {
      const normalized = status.toLowerCase();
      if (["1", "true", "success", "ok"].includes(normalized)) return true;
    }

    if (typeof success === "boolean") return success;
    if (typeof success === "number") return success === 1 || success === 200;
    if (typeof success === "string") {
      const normalized = success.toLowerCase();
      if (["1", "true", "success", "ok"].includes(normalized)) return true;
    }

    if (typeof statusCode === "number") return statusCode >= 200 && statusCode < 300;
    if (typeof status_code === "number") return status_code >= 200 && status_code < 300;

    if (typeof message === "string") {
      const normalizedMessage = message.toLowerCase();
      if (normalizedMessage.includes("success")) return true;
    }

    return false;
  };

  const extractOrderData = (response) => {
    const payload = response?.data;
    if (!payload) return null;
    if (payload.data) return payload.data;
    if (payload.order) return payload.order;
    if (payload.result) return payload.result;
    return null;
  };

  useEffect(() => {
    const loadCheckoutData = () => {
      try {
        const storedData = localStorage.getItem("checkout_data");
        if (storedData) {
          const data = JSON.parse(storedData);
          setCheckoutData(data);
        } else {
          toast.error("No checkout data found. Please add items to cart first.");
          router.push("/cart");
        }
      } catch (error) {
        toast.error("Error loading checkout data");
        router.push("/cart");
      } finally {
        setIsLoading(false);
      }
    };

    const loadAvailablePromo = async () => {
      try {
        const headers = {};
        if (user?.token) {
          headers.Authorization = `Bearer ${user.token}`;
        }

        const response = await axiosInstance.get("/get-promo", { headers });
        if (response.data.status) {
          setAvailablePromo(response.data.data);
        }
      } catch (error) {
        // Silently handle promo loading errors
      }
    };

    loadCheckoutData();

    // Pre-fill shipping address if saved for user
    if (user?.email) {
      const key = `shipping_address_${user.email}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          const savedData = JSON.parse(saved);
          setFormData(prev => ({ ...prev, ...savedData }));
        } catch (e) {
          // ignore parse errors
        }
      }
    }

    if (user?.token) {
      loadAvailablePromo();
    }
  }, [router, user]);

  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required";
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      errors.email = "Invalid email address";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^(\965)?[569]\d{7}$/.test(formData.phone)) {
      errors.phone = "Invalid phone number. Kuwait format: +965XXXXXXXX or 5XXXXXXXX";
    }

    if (!formData.address.trim()) {
      errors.address = "Address is required";
    }

    if (!formData.townCity.trim()) {
      errors.townCity = "Town/City is required";
    }

    if (!formData.state.trim()) {
      errors.state = "State is required";
    }

    if (!formData.zipCode.trim()) {
      errors.zipCode = "Zip code is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const handleOrderNow = async () => {
    if (!user?.token) {
      toast.error("Please login to place an order");
      return;
    }

    // Validate form
    if (!validateForm()) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    setIsProcessing(true);

    try {
      // Prepare order data with all required fields
      const orderData = {
        name: `${formData.fullName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        town: formData.townCity,
        state: formData.state,
        zipcode: formData.zipCode,
        payment_method: paymentMethod === "cash" ? "cod" : paymentMethod,
        subtotal: checkoutData.subtotal,
        total: finalTotal,
        charge: checkoutData.deliveryCharge,
        cart: checkoutData.items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: parseFloat(item.discount_price || item.regular_price)
        })),
        promo_code: appliedPromo?.code || null,
        promo_discount: promoDiscount || 0
      };

      // Helper: Save shipping address to localStorage
      const saveShippingAddress = () => {
        if (user?.email) {
          const key = `shipping_address_${user.email}`;
          localStorage.setItem(key, JSON.stringify(formData));
        }
      };

      // If cash on delivery, place order directly
      if (paymentMethod === "cash") {
        const response = await axiosInstance.post(
          "/order-create",
          orderData,
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        if (isResponseSuccessful(response)) {
          toast.success("Order placed successfully!");

          // Save shipping address if requested
          if (saveDetails) saveShippingAddress();

          // Clear cart and checkout data
          localStorage.removeItem("checkout_data");
          localStorage.removeItem("cart");

          // Remove server-side cart items immediately so navbar shows updated count
          try {
            const cartRes = await axiosInstance.get('/cart-items', { headers: { Authorization: `Bearer ${user.token}` } });
            if (cartRes?.data?.status && Array.isArray(cartRes.data.data)) {
              for (const ci of cartRes.data.data) {
                try {
                  await axiosInstance.post('/delete-cart', { id: ci.id }, { headers: { Authorization: `Bearer ${user.token}` } });
                } catch (err) {
                  // ignore individual delete errors
                }
              }
            }
          } catch (err) {
            // ignore errors fetching/deleting cart items
          }

          // Dispatch cart update event to update navbar cart count
          window.dispatchEvent(new Event('cartUpdated'));

          // Show success modal with order details
          setRecentOrder(extractOrderData(response));
          setIsSuccessModalOpen(true);
        } else {
          const message = response?.data?.message || "Failed to create order";
          throw new Error(message);
        }
      }
      // If online payment (visa, mastercard, apple pay, knet), redirect to payment gateway
      else if (["visa", "mastercard", "apple_pay", "knet"].includes(paymentMethod)) {
        const response = await axiosInstance.post(
          "/order-create",
          orderData,
          {
            headers: {
              Authorization: `Bearer ${user.token}`
            }
          }
        );

        const orderDetails = extractOrderData(response);

        if (isResponseSuccessful(response) && orderDetails?.payment_url) {
          // Save shipping address if requested
          if (saveDetails) saveShippingAddress();

          // Store order info for later reference
          if (orderDetails) {
            localStorage.setItem('pending_order', JSON.stringify({
              order_id: orderDetails.order_id,
              order_number: orderDetails.order_number,
              payment_url: orderDetails.payment_url
            }));
          }

          // Clear cart data locally
          localStorage.removeItem("checkout_data");
          localStorage.removeItem("cart");

          // Remove server-side cart items immediately so navbar shows updated count
          try {
            const cartRes = await axiosInstance.get('/cart-items', { headers: { Authorization: `Bearer ${user.token}` } });
            if (cartRes?.data?.status && Array.isArray(cartRes.data.data)) {
              for (const ci of cartRes.data.data) {
                try {
                  await axiosInstance.post('/delete-cart', { id: ci.id }, { headers: { Authorization: `Bearer ${user.token}` } });
                } catch (err) {
                  // ignore individual delete errors
                }
              }
            }
          } catch (err) {
            // ignore errors fetching/deleting cart items
          }

          window.dispatchEvent(new Event('cartUpdated'));

          // Redirect to payment gateway
          window.location.href = orderDetails.payment_url;
        } else {
          const message = response?.data?.message || "Failed to create payment";
          throw new Error(message);
        }
      }
    } catch (error) {
      console.error("Order creation error:", error);

      // Handle validation errors
      if (error.response?.status === 422 && error.response?.data?.data) {
        const validationErrors = error.response.data.data;
        const formattedErrors = {};
        let errorMessages = [];

        // Map API validation errors to form fields
        if (validationErrors.name) {
          formattedErrors.fullName = validationErrors.name[0];
          errorMessages.push(validationErrors.name[0]);
        }
        if (validationErrors.email) {
          formattedErrors.email = validationErrors.email[0];
          errorMessages.push(validationErrors.email[0]);
        }
        if (validationErrors.phone) {
          formattedErrors.phone = validationErrors.phone[0];
          errorMessages.push(validationErrors.phone[0]);
        }
        if (validationErrors.address) {
          formattedErrors.address = validationErrors.address[0];
          errorMessages.push(validationErrors.address[0]);
        }
        if (validationErrors.town) {
          formattedErrors.townCity = validationErrors.town[0];
          errorMessages.push(validationErrors.town[0]);
        }
        if (validationErrors.state) {
          formattedErrors.state = validationErrors.state[0];
          errorMessages.push(validationErrors.state[0]);
        }
        if (validationErrors.zipcode) {
          formattedErrors.zipCode = validationErrors.zipcode[0];
          errorMessages.push(validationErrors.zipcode[0]);
        }

        // Handle non-form field errors
        if (validationErrors.subtotal) {
          errorMessages.push(validationErrors.subtotal[0]);
        }
        if (validationErrors.payment_method) {
          errorMessages.push(validationErrors.payment_method[0]);
        }
        if (validationErrors.cart) {
          errorMessages.push(validationErrors.cart[0]);
        }
        if (validationErrors.charge) {
          errorMessages.push(validationErrors.charge[0]);
        }
        if (validationErrors.total) {
          errorMessages.push(validationErrors.total[0]);
        }

        setFormErrors(formattedErrors);

        // Show all error messages
        if (errorMessages.length > 0) {
          errorMessages.forEach(msg => toast.error(msg));
        } else {
          toast.error("Please check the form for errors");
        }
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to place order. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError("Please enter a valid promo code");
      return;
    }

    if (!checkoutData) {
      setPromoError("No order data found");
      return;
    }

    if (!user?.token) {
      setPromoError("Please login to apply promo code");
      return;
    }

    // Validate promo code format first
    if (!availablePromo || availablePromo.code !== promoCode.toUpperCase()) {
      setPromoError("Invalid promo code");
      return;
    }

    // Validate minimum amount before API call to prevent 400 error
    if (availablePromo.minimum_amount && checkoutData.subtotal < availablePromo.minimum_amount) {
      setPromoError(`Minimum order amount for this promo is KD ${availablePromo.minimum_amount}`);
      return;
    }

    // Validate maximum amount if exists
    if (availablePromo.maximum_amount && checkoutData.subtotal > availablePromo.maximum_amount) {
      setPromoError(`Maximum order amount for this promo is KD ${availablePromo.maximum_amount}`);
      return;
    }

    setPromoLoading(true);
    setPromoError("");

    try {
      const applyResponse = await axiosInstance.post(
        `/apply-promo`,
        {
          code: promoCode.toUpperCase(),
          order_amount: checkoutData.subtotal
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );

      console.log("Apply promo response:", applyResponse);

      if (applyResponse.data.status) {
        // Calculate discount safely
        let discount = 0;

        if (applyResponse.data.discount_amount) {
          discount = parseFloat(applyResponse.data.discount_amount);
        } else if (applyResponse.data.discount_percentage) {
          const percentage = parseFloat(applyResponse.data.discount_percentage);
          discount = (checkoutData.subtotal * percentage) / 100;
        } else if (availablePromo.type === "percent") {
          const discountPercent = availablePromo.discount_value || 10;
          discount = (checkoutData.subtotal * discountPercent) / 100;
        } else if (availablePromo.type === "fixed") {
          discount = availablePromo.discount_value || 0;
        }

        // Ensure discount is positive and doesn't exceed subtotal
        discount = Math.max(0, Math.min(discount, checkoutData.subtotal));

        setAppliedPromo(availablePromo);
        setPromoDiscount(discount);
        setPromoError("");
        toast.success(`Promo code "${availablePromo.code}" applied successfully!`);
      } else {
        setPromoError(applyResponse.data.message || "Failed to apply promo code");
        setAppliedPromo(null);
        setPromoDiscount(0);
      }
    } catch (error) {
      // Handle specific error cases without logging to console
      if (error.response?.status === 400) {
        // Bad Request - handle specific 400 errors gracefully
        if (error.response.data?.message?.includes('minimum') || error.response.data?.message?.includes('amount')) {
          setPromoError("Order amount does not meet the promo code requirements");
        } else {
          setPromoError(error.response.data?.message || "Invalid promo code application");
        }
      } else if (error.response?.status === 401) {
        setPromoError("Please login to apply promo code");
      } else if (error.response?.status === 404) {
        setPromoError("Promo code not found");
      } else if (error.response?.data?.message) {
        setPromoError(error.response.data.message);
      } else if (error.message === 'Network Error') {
        setPromoError("Network error. Please check your connection.");
      } else {
        setPromoError("Failed to apply promo code. Please try again.");
      }

      setAppliedPromo(null);
      setPromoDiscount(0);
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode("");
    setPromoDiscount(0);
    setPromoError("");
  };

  const finalTotal = checkoutData ? Math.max(0, checkoutData.total - promoDiscount) : 0;

  if (isLoading) {
    return (
      <Loader />
    );
  }

  if (!checkoutData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Checkout Data</h2>
          <p className="text-gray-600 mb-6">Please add items to your cart first.</p>
          <button
            onClick={() => router.push("/cart")}
            className="bg-heading text-white px-6 py-2 rounded-md hover:bg-gray-800 transition-colors"
          >
            Go to Cart
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionBanner title="Checkout" />
      <div className="container mx-auto p-4 font-inter px-10">
        <div className="flex flex-col md:flex-row gap-10 my-[120px] justify-between">
          {/* Shipping Address Section */}
          <div
            className="p-3 md:p-[30px] border shadow-md max-h-max md:w-[899px]"
          >
            <div className="bg-white p-6 rounded-lg space-y-[34px]">
              <h2 className="text-heading font-inter text-[22px] font-semibold mb-5">
                Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    placeholder="Enter your full name"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.fullName ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.fullName && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.fullName}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    placeholder="Enter your last name"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.lastName ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.lastName && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.lastName}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="emailAddress"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="emailAddress"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="Enter your email"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.email ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.email && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="phoneNumber"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="e.g. +96551234567 or 51234567"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.phone ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.phone && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="address"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Address <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    placeholder="Enter your address"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.address ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.address && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="townCity"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Town/City <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="townCity"
                    value={formData.townCity}
                    onChange={(e) => handleInputChange("townCity", e.target.value)}
                    placeholder="Enter your town/city"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.townCity ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.townCity && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.townCity}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="state"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    State <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleInputChange("state", e.target.value)}
                    placeholder="Enter your state"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.state ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.state && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.state}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="zipCode"
                    className="block text-sm font-medium text-heading mb-1"
                  >
                    Zip Code <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode}
                    onChange={(e) => handleInputChange("zipCode", e.target.value)}
                    placeholder="Enter your zip code"
                    className={`w-full h-[50px] border rounded-[8px] ${formErrors.zipCode ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                  />
                  {formErrors.zipCode && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.zipCode}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2 mt-4 mb-[34px]">
                <Checkbox id="saveDetails" checked={saveDetails} onCheckedChange={setSaveDetails} />
                <label
                  htmlFor="saveDetails"
                  className="text-[18px] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-secondary"
                >
                  Save your details for future order purpose
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary & Payment Section */}
          <div
            className="p-3 md:p-[30px] shadow-md border md:w-[681px]"
          >
            <div className="bg-white p-6 rounded-lg space-y-6">
              <h2 className="text-heading font-inter text-[22px] font-semibold mb-6 text-center">
                Order Summary
              </h2>

              {/* Order Items */}
              <div className="space-y-3 max-h-40 overflow-y-auto">
                {checkoutData.items.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex justify-between items-center text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.product_name}</span>
                      <span className="text-gray-500">x{item.quantity}</span>
                    </div>
                    <span className="font-medium">
                      KD {(
                        parseFloat(item.discount_price || item.regular_price) * item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <hr className="border-[#DBDBDB]" />

              {/* Promo Code Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[18px] font-medium text-heading">
                    Promo Code
                  </label>
                  {availablePromo && !appliedPromo && (
                    <div className="text-sm bg-blue-50 text-blue-600 px-2 py-1 rounded">
                      Available: <span className="font-semibold">{availablePromo.code}</span>
                      {availablePromo.minimum_amount && (
                        <span className="text-xs ml-2 block mt-1">
                          Min. order: KD {availablePromo.minimum_amount}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Amount requirement warning */}
                {availablePromo && availablePromo.minimum_amount && checkoutData.subtotal < availablePromo.minimum_amount && !appliedPromo && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-yellow-700 text-sm">
                      Add <strong>KD {(availablePromo.minimum_amount - checkoutData.subtotal).toFixed(2)}</strong> more to use this promo code
                    </p>
                  </div>
                )}

                {!appliedPromo ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          value={promoCode}
                          onChange={(e) => {
                            setPromoCode(e.target.value.toUpperCase());
                            setPromoError("");
                          }}
                          placeholder="Enter promo code"
                          className={`pl-10 h-[45px] border rounded-[8px] ${promoError ? 'border-red-500' : 'border-[#E5E5E5]'}`}
                          disabled={promoLoading}
                        />
                      </div>
                      <Button
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoCode.trim()}
                        className="bg-[#A96E46] hover:bg-[#8B5A3C] text-white px-4 h-[45px] rounded-[8px]"
                      >
                        {promoLoading ? "Applying..." : "Apply"}
                      </Button>
                    </div>
                    {promoError && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-red-700 text-sm">{promoError}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium text-green-700">
                        {appliedPromo.code} applied (-KD {promoDiscount.toFixed(2)})
                      </span>
                    </div>
                    <button
                      onClick={handleRemovePromo}
                      className="text-red-500 hover:text-red-700"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Order Totals */}
              <div className="space-y-4 mb-6 text-heading font-inter">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span>KD {checkoutData.subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Delivery Charge</span>
                  <span>KD {checkoutData.deliveryCharge.toFixed(2)}</span>
                </div>

                {appliedPromo && promoDiscount > 0 && (
                  <div className="flex justify-between items-center text-green-600">
                    <span>Promo Discount ({appliedPromo.code})</span>
                    <span>-KD {promoDiscount.toFixed(2)}</span>
                  </div>
                )}

                <hr className="border-[#DBDBDB]" />
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total</span>
                  <span>KD {finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Section */}
              <h2 className="text-xl font-medium text-black mb-4">Select payment method</h2>

              <div className="space-y-4 mb-8">
                {/* Cash on Delivery */}
                <div
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex items-center gap-4 p-3.5 rounded-xl cursor-pointer transition-all duration-300 group ${paymentMethod === "cash"
                    ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
                    : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
                    }`}
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${paymentMethod === "cash"
                        ? "border-primary bg-primary/90 shadow-inner"
                        : "border-gray-400 group-hover:border-primary/80"
                        }`}
                    >
                      {paymentMethod === "cash" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
                      )}
                    </div>
                  </div>

                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src="/icons/cash.png"
                      alt="Cash on Delivery"
                      width={48}
                      height={48}
                      className="w-8 h-8 object-contain drop-shadow-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
                      Cash on Delivery
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pay when you receive your order</div>
                  </div>
                  {paymentMethod === "cash" && (
                    <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
                  )}
                </div>

                {/* Visa */}
                <div
                  onClick={() => setPaymentMethod("visa")}
                  className={`flex items-center gap-4 p-3.5 rounded-xl cursor-pointer transition-all duration-300 group ${paymentMethod === "visa"
                    ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
                    : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
                    }`}
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${paymentMethod === "visa"
                        ? "border-primary bg-primary/90 shadow-inner"
                        : "border-gray-400 group-hover:border-primary/80"
                        }`}
                    >
                      {paymentMethod === "visa" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
                      )}
                    </div>
                  </div>
                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg border border-blue-200 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src="/icons/visa.png"
                      alt="Visa Card"
                      width={48}
                      height={48}
                      className="w-10 h-6 object-contain drop-shadow-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
                      Visa Card
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pay securely with your Visa card</div>
                  </div>
                  {paymentMethod === "visa" && (
                    <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
                  )}
                </div>

                {/* MasterCard */}
                <div
                  onClick={() => setPaymentMethod("mastercard")}
                  className={`flex items-center gap-4 p-3.5 rounded-xl cursor-pointer transition-all duration-300 group ${paymentMethod === "mastercard"
                    ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
                    : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
                    }`}
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${paymentMethod === "mastercard"
                        ? "border-primary bg-primary/90 shadow-inner"
                        : "border-gray-400 group-hover:border-primary/80"
                        }`}
                    >
                      {paymentMethod === "mastercard" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
                      )}
                    </div>
                  </div>
                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 rounded-lg border border-red-200 group-hover:scale-105 transition-transform duration-300">
                    <div className="flex items-center relative">
                      <div className="w-5 h-5 bg-red-500 rounded-full shadow-sm"></div>
                      <div className="w-5 h-5 bg-yellow-500 rounded-full shadow-sm -ml-2.5"></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
                      MasterCard
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pay securely with your MasterCard</div>
                  </div>
                  {paymentMethod === "mastercard" && (
                    <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
                  )}
                </div>

                {/* Apple Pay */}
                <div
                  onClick={() => setPaymentMethod("apple_pay")}
                  className={`flex items-center gap-4 p-3.5 rounded-xl cursor-pointer transition-all duration-300 group ${paymentMethod === "apple_pay"
                    ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
                    : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
                    }`}
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${paymentMethod === "apple_pay"
                        ? "border-primary bg-primary/90 shadow-inner"
                        : "border-gray-400 group-hover:border-primary/80"
                        }`}
                    >
                      {paymentMethod === "apple_pay" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
                      )}
                    </div>
                  </div>
                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src="/icons/apple_pay.png"
                      alt="Apple Pay"
                      width={48}
                      height={48}
                      className="w-8 h-8 object-contain drop-shadow-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
                      Apple Pay
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pay with Touch ID or Face ID</div>
                  </div>
                  {paymentMethod === "apple_pay" && (
                    <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
                  )}
                </div>

                {/* KNET */}
                <div
                  onClick={() => setPaymentMethod("knet")}
                  className={`flex items-center gap-4 p-3.5 rounded-xl cursor-pointer transition-all duration-300 group ${paymentMethod === "knet"
                    ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
                    : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
                    }`}
                >
                  <div className="relative flex items-center justify-center">
                    <div
                      className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${paymentMethod === "knet"
                        ? "border-primary bg-primary/90 shadow-inner"
                        : "border-gray-400 group-hover:border-primary/80"
                        }`}
                    >
                      {paymentMethod === "knet" && (
                        <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
                      )}
                    </div>
                  </div>
                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg border border-green-200 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src="/icons/knet.png"
                      alt="KNET"
                      width={48}
                      height={48}
                      className="w-8 h-8 object-contain drop-shadow-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
                      KNET
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pay with your Kuwait bank card</div>
                  </div>
                  {paymentMethod === "knet" && (
                    <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
                  )}
                </div>
              </div>

              <Button
                className="w-full bg-black hover:bg-gray-800 text-white py-[25px] text-lg font-medium mt-6 rounded-none"
                onClick={handleOrderNow}
                disabled={isProcessing}
              >
                {isProcessing
                  ? (paymentMethod === "cash" ? "Processing..." : "Redirecting to payment...")
                  : paymentMethod === "cash"
                    ? "Place Order"
                    : paymentMethod === "apple_pay"
                      ? "Pay with Apple Pay"
                      : paymentMethod === "visa"
                        ? "Pay with Visa"
                        : paymentMethod === "mastercard"
                          ? "Pay with MasterCard"
                          : paymentMethod === "knet"
                            ? "Pay with KNET"
                            : "Proceed to Payment"}
              </Button>

            </div>


          </div>
        </div>
      </div>
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        onHomeClick={() => {
          setIsSuccessModalOpen(false);
          router.push("/");
        }}
        onProfileClick={() => {
          setIsSuccessModalOpen(false);
          router.push("/profile");
        }}
        orderId={recentOrder?.order_number || recentOrder?.order_id || undefined}
      />
    </div>
  );
};

export default CheckoutForm;