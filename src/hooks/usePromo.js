import { useState } from 'react';


export const usePromo = (checkoutData, user) => {
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [availablePromo, setAvailablePromo] = useState(null);
  const [promoError, setPromoError] = useState("");

  return {
    promoCode,
    appliedPromo,
    promoLoading,
    promoDiscount,
    availablePromo,
    promoError,
    setPromoCode,
    setAppliedPromo,
    setPromoLoading,
    setPromoDiscount,
    setAvailablePromo,
    setPromoError,
    handleApplyPromo,
    handleRemovePromo
  };
};