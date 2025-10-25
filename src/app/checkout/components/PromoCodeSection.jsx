import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag, CheckCircle, XCircle } from "lucide-react";

const PromoCodeSection = ({
  promoCode,
  appliedPromo,
  promoLoading,
  promoDiscount,
  availablePromo,
  promoError,
  subtotal,
  onPromoCodeChange,
  onApplyPromo,
  onRemovePromo
}) => {
  return (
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
      {availablePromo && availablePromo.minimum_amount && subtotal < availablePromo.minimum_amount && !appliedPromo && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-yellow-700 text-sm">
            Add <strong>KD {(availablePromo.minimum_amount - subtotal).toFixed(2)}</strong> more to use this promo code
          </p>
        </div>
      )}

      {!appliedPromo ? (
        <PromoCodeInput
          promoCode={promoCode}
          promoLoading={promoLoading}
          promoError={promoError}
          onPromoCodeChange={onPromoCodeChange}
          onApplyPromo={onApplyPromo}
        />
      ) : (
        <AppliedPromo
          appliedPromo={appliedPromo}
          promoDiscount={promoDiscount}
          onRemovePromo={onRemovePromo}
        />
      )}
    </div>
  );
};

const PromoCodeInput = ({ promoCode, promoLoading, promoError, onPromoCodeChange, onApplyPromo }) => (
  <div className="space-y-2">
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          value={promoCode}
          onChange={(e) => {
            onPromoCodeChange(e.target.value.toUpperCase());
          }}
          placeholder="Enter promo code"
          className={`pl-10 h-[45px] border rounded-[8px] ${promoError ? 'border-red-500' : 'border-[#E5E5E5]'}`}
          disabled={promoLoading}
        />
      </div>
      <Button
        onClick={onApplyPromo}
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
);

const AppliedPromo = ({ appliedPromo, promoDiscount, onRemovePromo }) => (
  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
    <div className="flex items-center gap-2">
      <CheckCircle className="h-4 w-4 text-green-500" />
      <span className="text-sm font-medium text-green-700">
        {appliedPromo.code} applied (-KD {promoDiscount.toFixed(2)})
      </span>
    </div>
    <button
      onClick={onRemovePromo}
      className="text-red-500 hover:text-red-700"
    >
      <XCircle className="h-4 w-4" />
    </button>
  </div>
);

export default PromoCodeSection;