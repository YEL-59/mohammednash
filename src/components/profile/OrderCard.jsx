
import { useTranslation } from "react-i18next";

const OrderCard = ({ order }) => {
  const { t } = useTranslation();
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-center border-b border-gray-200 pb-4 mb-4">
        <div className="flex items-center gap-4">
          <span className="text-lg font-semibold text-[#1A1A1A]">{order.orderId}</span>
          <span className="text-gray-500 text-sm">{order.orderDate}</span>
        </div>
        <span className="text-lg font-semibold text-[#1A1A1A]">{order.totalAmount}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Product Info */}
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 flex-shrink-0">
            <img
              src={order.productImage || "/placeholder.svg"}
              alt={order.productName}
              className="rounded-lg object-cover bg-gray-100 w-full h-full"
            />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1A1A1A] mb-1">{order.productName}</h3>
            <p className="text-gray-500 text-sm">{order.productWeight}</p>
          </div>
        </div>

        {/* Shipping Info */}
        <div className="space-y-2">
          <h3 className="text-base font-semibold text-[#1A1A1A]">{t("profile.shippingInfo")}</h3>
          <div className="space-y-1">
            <p className="text-gray-700 text-sm font-medium">{order.shippingLocation}</p>
            <p className="text-gray-500 text-sm leading-relaxed">{order.shippingAddress}</p>
          </div>
        </div>

        {/* Order Status */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-[#1A1A1A]">{t("profile.orderStatus")}</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[#D4AF37] font-semibold">{t("profile.confirmed")}</span>
              <span className="text-gray-500">{t("profile.shipped")}</span>
              <span className="text-gray-500">{t("profile.delivered")}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-[#D4AF37] h-2.5 rounded-full transition-all duration-300"
                style={{ width: order.statusProgress }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderCard