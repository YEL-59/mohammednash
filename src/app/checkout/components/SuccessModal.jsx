
import { useTranslation } from "react-i18next";

const SuccessModal = ({ isOpen, onClose, onHomeClick, onProfileClick }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full transform transition-all">

          {/* Success Icon Section */}
          <div className="flex flex-col items-center px-8 pt-10 pb-6">
            {/* Animated Success Tick with Wave Circles */}
            <div className="relative mb-6">
              {/* Wave Circle 1 */}
              <div className="absolute inset-0 w-24 h-24 border-4 border-[#CFA54B] border-opacity-20 animate-ping-slow rounded-full" />

              {/* Wave Circle 2 */}
              <div className="absolute inset-0 w-24 h-24 border-4 border-[#CFA54B] border-opacity-15 animate-ping-slow rounded-full animation-delay-300" />

              {/* Wave Circle 3 */}
              <div className="absolute inset-0 w-24 h-24 border-4 border-[#CFA54B] border-opacity-10 animate-ping-slow rounded-full animation-delay-600" />

              {/* Main Tick Container */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Tick Background */}
                <div className="absolute inset-0 bg-opacity-10 rounded-full" />

                {/* Success Tick */}
                <svg
                  className="w-26 h-16 text-[#CFA54B] animate-scaleIn relative z-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="3"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 12l4 4L18 8"
                  />
                </svg>
              </div>
            </div>

            {/* Success Text */}
            <div className="text-center mb-2">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {t("checkout.orderSuccessful")}
              </h3>
              <p className="text-gray-600 mb-1">
                {t("checkout.orderPlacedSuccessfully")}
              </p>

            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 mx-6 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">{t("checkout.estimatedDelivery")}</span>
              <span className="font-semibold text-gray-900">{t("checkout.estimatedDeliveryTime")}</span>
            </div>
            <div className="flex justify-between items-center text-sm mt-2">
              <span className="text-gray-600">{t("checkout.paymentStatus")}</span>
              <span className="font-semibold text-green-600 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {t("checkout.paymentStatusValue")}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 px-6 pb-8">
            <button
              onClick={onHomeClick}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
            >
              {t("checkout.backToHome")}
            </button>
            <button
              onClick={onProfileClick}
              className="flex-1 py-3 px-4 bg-[#CFA54B]  text-white rounded-xl font-semibold hover:bg-primary/90
               transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#CFA54B] focus:ring-offset-2 shadow-sm"
            >
              {t("checkout.viewProfile")}
            </button>
          </div>

          {/* Continue Shopping Link */}
          <div className="text-center pb-6">
            <button
              onClick={onClose}
              className="text-sm text-[#CFA54B] font-medium hover:bg-primary/90 transition-colors duration-200 focus:outline-none focus:underline"
            >
              {t("checkout.continueShopping")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;