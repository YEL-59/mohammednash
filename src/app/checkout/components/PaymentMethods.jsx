import { Button } from "@/components/ui/button";
import { useState } from "react";

const PaymentMethods = ({ isProcessing, onPayClick }) => {
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const paymentOptions = [
    {
      id: "cash",
      name: "Cash on Delivery",
      description: "Pay when you receive your order",
      icon: "/icons/cash.png",
      iconClass: "w-8 h-8"
    },
    {
      id: "visa",
      name: "Visa Card",
      description: "Pay securely with your Visa card",
      icon: "/icons/visa.png",
      iconClass: "w-10 h-6"
    },
    {
      id: "mastercard",
      name: "MasterCard",
      description: "Pay securely with your MasterCard",
      icon: "/icons/money.png",
      iconClass: "w-8 h-8"
    },
    {
      id: "apple_pay",
      name: "Apple Pay",
      description: "Pay with Touch ID or Face ID",
      icon: "/icons/apple_pay.png",
      iconClass: "w-8 h-8"
    },
    {
      id: "knet",
      name: "KNET",
      description: "Pay with your Kuwait bank card",
      icon: "/icons/knet.png",
      iconClass: "w-8 h-8"
    }
  ];

  const getButtonText = () => {
    if (isProcessing) {
      return paymentMethod === "cash" ? "Processing..." : "Processing payment...";
    }

    switch (paymentMethod) {
      case "cash":
        return "Place Order";
      case "apple_pay":
        return "Pay with Apple Pay";
      case "visa":
        return "Pay with Visa";
      case "mastercard":
        return "Pay with MasterCard";
      case "knet":
        return "Pay with KNET";
      default:
        return "Proceed to Payment";
    }
  };

  return (
    <>
      <h2 className="text-xl font-medium text-black mb-4">Select payment method</h2>

      <div className="space-y-4 mb-8">
        {paymentOptions.map((option) => (
          <PaymentOption
            key={option.id}
            option={option}
            isSelected={paymentMethod === option.id}
            onSelect={() => setPaymentMethod(option.id)}
          />
        ))}
      </div>

      <Button
        className="w-full bg-black hover:bg-gray-800 text-white py-[25px] text-lg font-medium mt-6 rounded-none"
        onClick={onPayClick}
        disabled={isProcessing}
      >
        {getButtonText()}
      </Button>
    </>
  );
};

const PaymentOption = ({ option, isSelected, onSelect }) => {
  const getGradientClass = (id) => {
    switch (id) {
      case "cash":
        return "from-green-50 to-green-100 border-green-200";
      case "visa":
        return "from-blue-50 to-indigo-100 border-blue-200";
      case "mastercard":
      case "apple_pay":
        return "from-gray-50 to-gray-100 border-gray-200";
      case "knet":
        return "from-green-50 to-emerald-100 border-green-200";
      default:
        return "from-gray-50 to-gray-100 border-gray-200";
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`flex items-center gap-4 p-2 px-4 rounded-xl cursor-pointer transition-all duration-300 group ${isSelected
          ? "border-1 border-primary bg-blue-50 shadow-md shadow-primary/10"
          : "border-1 border-gray-200 bg-white hover:border-primary/20 hover:shadow-md hover:shadow-primary/30"
        }`}
    >
      <div className="relative flex items-center justify-center">
        <div
          className={`w-6 h-6 rounded-full border-1 flex items-center justify-center transition-all duration-300 ${isSelected
              ? "border-primary bg-primary/90 shadow-inner"
              : "border-gray-400 group-hover:border-primary/80"
            }`}
        >
          {isSelected && (
            <div className="w-2.5 h-2.5 rounded-full bg-white transform scale-100 transition-transform duration-300"></div>
          )}
        </div>
      </div>

      <div className={`w-12 h-12 flex items-center justify-center bg-gradient-to-br ${getGradientClass(option.id)} rounded-lg border group-hover:scale-105 transition-transform duration-300`}>
        <img
          src={option.icon}
          alt={option.name}
          width={48}
          height={48}
          className={`${option.iconClass} object-contain drop-shadow-sm`}
        />
      </div>

      <div className="flex-1">
        <div className="font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors duration-300">
          {option.name}
        </div>
        <div className="text-sm text-gray-600 mt-1">{option.description}</div>
      </div>

      {isSelected && (
        <div className="w-2 h-2 bg-primary/90 rounded-full animate-pulse"></div>
      )}
    </div>
  );
};

export default PaymentMethods;