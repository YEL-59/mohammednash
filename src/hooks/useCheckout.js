import { useState } from 'react';


export const useCheckout = () => {
  const [checkoutData, setCheckoutData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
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

  // ... include all the checkout-related functions from your original component

  return {
    checkoutData,
    isLoading,
    formData,
    formErrors,
    saveDetails,
    isSuccessModalOpen,
    recentOrder,
    isProcessing,
    setCheckoutData,
    setIsLoading,
    setFormData,
    setFormErrors,
    setSaveDetails,
    setIsSuccessModalOpen,
    setRecentOrder,
    setIsProcessing,
    validateForm,
    handleInputChange,
    handleOrderNow
  };
};