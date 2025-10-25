import PaymentMethods from "./PaymentMethods";
import PromoCodeSection from "./PromoCodeSection";


const OrderSummary = ({
  checkoutData,
  promoCode,
  appliedPromo,
  promoLoading,
  promoDiscount,
  availablePromo,
  promoError,
  finalTotal,
  isProcessing,
  onPromoCodeChange,
  onApplyPromo,
  onRemovePromo,
  onPayClick
}) => {
  return (
    <div className="p-3 md:p-[30px] shadow-md border md:w-[681px]">
      <div className="bg-white p-6 rounded-lg space-y-6">
        <h2 className="text-heading font-inter text-[22px] font-semibold mb-6 text-center">
          Order Summary
        </h2>

        {/* Order Items */}
        <OrderItems items={checkoutData.items} />

        <hr className="border-[#DBDBDB]" />

        {/* Promo Code Section */}
        <PromoCodeSection
          promoCode={promoCode}
          appliedPromo={appliedPromo}
          promoLoading={promoLoading}
          promoDiscount={promoDiscount}
          availablePromo={availablePromo}
          promoError={promoError}
          subtotal={checkoutData.subtotal}
          onPromoCodeChange={onPromoCodeChange}
          onApplyPromo={onApplyPromo}
          onRemovePromo={onRemovePromo}
        />

        {/* Order Totals */}
        <OrderTotals
          subtotal={checkoutData.subtotal}
          deliveryCharge={checkoutData.deliveryCharge}
          appliedPromo={appliedPromo}
          promoDiscount={promoDiscount}
          finalTotal={finalTotal}
        />

        {/* Payment Section */}
        <PaymentMethods
          isProcessing={isProcessing}
          onPayClick={onPayClick}
        />
      </div>
    </div>
  );
};

const OrderItems = ({ items }) => (
  <div className="space-y-3 max-h-40 overflow-y-auto">
    {items.map((item) => (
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
);

const OrderTotals = ({ subtotal, deliveryCharge, appliedPromo, promoDiscount, finalTotal }) => (
  <div className="space-y-4 mb-6 text-heading font-inter">
    <div className="flex justify-between items-center">
      <span>Subtotal</span>
      <span>KD {subtotal.toFixed(2)}</span>
    </div>

    <div className="flex justify-between items-center">
      <span>Delivery Charge</span>
      <span>KD {deliveryCharge.toFixed(2)}</span>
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
);

export default OrderSummary;