import { useState, useCallback, useEffect, useMemo } from "react";

/* import visaIcon from "./icons/visa.png"
import mastercardIcon from "./icons/visa.png"
import knet from "./icons/knet.png"
import applePayIcon from "./icons/apple_pay.png" */

const emptyFormState = {
  cardNumber: "",
  expiryDate: "",
  cvv: "",
  cardHolder: "",
  knetPin: ""
};

const VALIDATION_CONFIG = {
  KNET: {
    validExpiry: "09/30",
    validCVV: "1234",
    notes: "Use expiry date 09/30 for successful transactions"
  },
  VISA: {
    validExpiry: ["12/25", "01/39"],
    validCVV: "207",
    notes: "Use expiry date 12/25 or 01/39 for approved transactions"
  },
  MASTERCARD: {
    validExpiry: ["12/25", "01/39"],
    validCVV: "123",
    notes: "Use 12/25 or 01/39 for successful transactions"
  },
  AMEX: {
    validExpiry: "01/39",
    validCVV: "1234",
    notes: "Use expiry date 01/39 for approved transactions"
  }
};

const PaymentModal = ({
  isOpen,
  onClose,
  onPaymentSubmit,
  amount,
  currency = "KWD",
  cardType = "KNET"
}) => {
  const normalizedMethod = useMemo(() => cardType?.toUpperCase() || "KNET", [cardType]);
  const [formData, setFormData] = useState(emptyFormState);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

  const validationConfig = VALIDATION_CONFIG[normalizedMethod];

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => setIsVisible(true));
      setFormData(emptyFormState);
      setFieldErrors({});
      setIsProcessing(false);
    } else {
      setIsVisible(false);
      const timeout = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [normalizedMethod, isOpen]);

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  }, [fieldErrors]);

  const formatCardNumber = (value) => value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim();
  const formatExpiryDate = (value) => value.replace(/\D/g, "").replace(/(\d{2})(\d)/, "$1/$2");

  // Validation functions
  const validateExpiryDate = (expiry) => {
    if (!validationConfig?.validExpiry) return true;

    const validExpiries = Array.isArray(validationConfig.validExpiry)
      ? validationConfig.validExpiry
      : [validationConfig.validExpiry];

    return validExpiries.includes(expiry);
  };

  const validateCVV = (cvv) => {
    if (!validationConfig?.validCVV) return true;
    return cvv === validationConfig.validCVV;
  };

  const validateForm = () => {
    const errors = {};

    if (normalizedMethod !== "APPLE_PAY") {
      // Card number validation
      if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, "").length !== 16) {
        errors.cardNumber = "Please enter a valid 16-digit card number";
      }

      // Expiry date validation
      if (!formData.expiryDate) {
        errors.expiryDate = "Expiry date is required";
      } else if (!validateExpiryDate(formData.expiryDate)) {
        const validExpiries = Array.isArray(validationConfig.validExpiry)
          ? validationConfig.validExpiry.join(" or ")
          : validationConfig.validExpiry;
        errors.expiryDate = `Please use expiry date: ${validExpiries}`;
      }

      // CVV validation
      if (!formData.cvv) {
        errors.cvv = "CVV is required";
      } else if (!validateCVV(formData.cvv)) {
        errors.cvv = `Please use CVV: ${validationConfig.validCVV}`;
      }

      // KNET PIN validation
      if (normalizedMethod === "KNET" && (!formData.knetPin || formData.knetPin.length !== 4)) {
        errors.knetPin = "PIN must be 4 digits";
      }

      // Cardholder name validation
      if (!formData.cardHolder) {
        errors.cardHolder = "Cardholder name is required";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    if (isProcessing) return;

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);

    try {
      const payload = {
        method: normalizedMethod,
        amount,
        ...formData
      };

      await onPaymentSubmit(payload);
    } catch (error) {
      console.error("Payment error:", error);
    } finally {
      setIsProcessing(false);
    }
  }, [normalizedMethod, amount, formData, onPaymentSubmit, isProcessing]);

  const getPaymentIcon = () => {
    switch (normalizedMethod) {
      case "KNET":
        return "🏦";
      case "VISA":
        return "💳";
      case "MASTERCARD":
        return "💳";
      case "AMEX":
        return "💳";
      case "APPLE_PAY":
        return "📱";
      default:
        return "💳";
    }
  };

  const getPaymentName = () => {
    switch (normalizedMethod) {
      case "KNET":
        return "KNET";
      case "VISA":
        return "VISA";
      case "MASTERCARD":
        return "MasterCard";
      case "AMEX":
        return "American Express";
      case "APPLE_PAY":
        return "Apple Pay";
      default:
        return normalizedMethod;
    }
  };

  const getInputClassName = (fieldName) => {
    const baseClass = "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#cfa54b] focus:border-transparent transition-colors";
    if (fieldErrors[fieldName]) {
      return `${baseClass} border-red-500 bg-red-50`;
    }
    return `${baseClass} border-gray-300 bg-white`;
  };

  const renderPaymentFields = () => {
    switch (normalizedMethod) {
      case "KNET":
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="knet-card" className="block text-sm font-medium text-gray-700 mb-1">
                KNET Card Number
              </label>
              <input
                id="knet-card"
                type="text"
                value={formData.cardNumber}
                onChange={(event) => handleInputChange("cardNumber", event.target.value.replace(/\D/g, ""))}
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                className={getInputClassName("cardNumber")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardNumber && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardNumber}</p>
              )}
            </div>

            <div>
              <label htmlFor="knet-expiry" className="block text-sm font-medium text-gray-700 mb-1">
                Expiry Date
              </label>
              <input
                id="knet-expiry"
                type="text"
                value={formatExpiryDate(formData.expiryDate)}
                onChange={(event) => handleInputChange("expiryDate", event.target.value)}
                placeholder="09/30"
                maxLength={5}
                className={getInputClassName("expiryDate")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.expiryDate && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.expiryDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="knet-pin" className="block text-sm font-medium text-gray-700 mb-1">
                PIN
              </label>
              <input
                id="knet-pin"
                type="password"
                value={formData.knetPin}
                onChange={(event) => handleInputChange("knetPin", event.target.value.replace(/\D/g, ""))}
                placeholder="1234"
                maxLength={4}
                className={getInputClassName("knetPin")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.knetPin && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.knetPin}</p>
              )}
            </div>
          </div>
        );

      case "VISA":
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="card-number" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <input
                id="card-number"
                type="text"
                value={formatCardNumber(formData.cardNumber)}
                onChange={(event) => handleInputChange("cardNumber", event.target.value.replace(/\D/g, ""))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className={getInputClassName("cardNumber")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardNumber && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardNumber}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  id="expiry"
                  type="text"
                  value={formatExpiryDate(formData.expiryDate)}
                  onChange={(event) => handleInputChange("expiryDate", event.target.value)}
                  placeholder="12/25 or 01/39"
                  maxLength={5}
                  className={getInputClassName("expiryDate")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.expiryDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  id="cvv"
                  type="password"
                  value={formData.cvv}
                  onChange={(event) => handleInputChange("cvv", event.target.value.replace(/\D/g, ""))}
                  placeholder="207"
                  maxLength={3}
                  className={getInputClassName("cvv")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.cvv && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.cvv}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="cardholder" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </label>
              <input
                id="cardholder"
                type="text"
                value={formData.cardHolder}
                onChange={(event) => handleInputChange("cardHolder", event.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className={getInputClassName("cardHolder")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardHolder && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardHolder}</p>
              )}
            </div>
          </div>
        );

      case "MASTERCARD":
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="card-number" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <input
                id="card-number"
                type="text"
                value={formatCardNumber(formData.cardNumber)}
                onChange={(event) => handleInputChange("cardNumber", event.target.value.replace(/\D/g, ""))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className={getInputClassName("cardNumber")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardNumber && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardNumber}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  id="expiry"
                  type="text"
                  value={formatExpiryDate(formData.expiryDate)}
                  onChange={(event) => handleInputChange("expiryDate", event.target.value)}
                  placeholder="12/25 or 01/39"
                  maxLength={5}
                  className={getInputClassName("expiryDate")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.expiryDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  id="cvv"
                  type="password"
                  value={formData.cvv}
                  onChange={(event) => handleInputChange("cvv", event.target.value.replace(/\D/g, ""))}
                  placeholder="123"
                  maxLength={3}
                  className={getInputClassName("cvv")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.cvv && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.cvv}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="cardholder" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </label>
              <input
                id="cardholder"
                type="text"
                value={formData.cardHolder}
                onChange={(event) => handleInputChange("cardHolder", event.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className={getInputClassName("cardHolder")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardHolder && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardHolder}</p>
              )}
            </div>
          </div>
        );

      case "AMEX":
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="card-number" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <input
                id="card-number"
                type="text"
                value={formatCardNumber(formData.cardNumber)}
                onChange={(event) => handleInputChange("cardNumber", event.target.value.replace(/\D/g, ""))}
                placeholder="1234 567890 12345"
                maxLength={17}
                className={getInputClassName("cardNumber")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardNumber && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardNumber}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  id="expiry"
                  type="text"
                  value={formatExpiryDate(formData.expiryDate)}
                  onChange={(event) => handleInputChange("expiryDate", event.target.value)}
                  placeholder="01/39"
                  maxLength={5}
                  className={getInputClassName("expiryDate")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.expiryDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  id="cvv"
                  type="password"
                  value={formData.cvv}
                  onChange={(event) => handleInputChange("cvv", event.target.value.replace(/\D/g, ""))}
                  placeholder="1234"
                  maxLength={4}
                  className={getInputClassName("cvv")}
                  required
                  disabled={isProcessing}
                />
                {fieldErrors.cvv && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.cvv}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="cardholder" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </label>
              <input
                id="cardholder"
                type="text"
                value={formData.cardHolder}
                onChange={(event) => handleInputChange("cardHolder", event.target.value.toUpperCase())}
                placeholder="JOHN DOE"
                className={getInputClassName("cardHolder")}
                required
                disabled={isProcessing}
              />
              {fieldErrors.cardHolder && (
                <p className="text-red-500 text-xs mt-1">{fieldErrors.cardHolder}</p>
              )}
            </div>
          </div>
        );

      case "APPLE_PAY":
        return (
          <div className="text-center py-4">
            <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed border-gray-300">
              <div className="text-4xl mb-3">📱</div>
              <p className="text-gray-600 text-sm mb-4">
                You'll be redirected to Apple Pay to complete your payment securely.
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-4">
            <p className="text-gray-600">Unsupported payment method selected.</p>
          </div>
        );
    }
  };

  const handleRequestClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      onClose?.();
    }, 200);
  }, [onClose]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center p-4 z-50 transition-opacity duration-200 ease-out ${isVisible ? "opacity-100 bg-black/40" : "opacity-0 bg-black/20 pointer-events-none"}`}
    >
      <div
        className={`bg-white rounded-xl shadow-2xl max-w-md w-full transform transition-all duration-200 ease-out ${isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-4 scale-95"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getPaymentIcon()}</span>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Complete Payment</h2>
              <p className="text-sm text-gray-600">via {getPaymentName()}</p>
            </div>
          </div>
          <button
            onClick={handleRequestClose}
            disabled={isProcessing}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Amount Display */}
        {amount && (
          <div className="p-6" style={{ backgroundColor: '#f8f5ef', borderBottom: '1px solid #e5d7b8' }}>
            <div className="text-center">
              <span className="text-gray-600 text-sm">Total Amount:</span>
              <div className="text-2xl font-bold text-gray-900 mt-1">
                {currency} {amount}
              </div>
            </div>
          </div>
        )}

        <div className="p-6">
          <form onSubmit={handleSubmit}>
            {renderPaymentFields()}

            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleRequestClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-[#f8f5ef] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 px-4 py-3 bg-[#cfa54b] text-white rounded-lg font-medium hover:bg-[#b38d3c] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  `Pay ${amount ? `${currency} ${amount}` : ""}`
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;