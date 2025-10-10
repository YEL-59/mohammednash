"  "
import { useState } from "react";
import CartTable from "@/components/cart/CartTable";
import RelatedProducts from "@/components/products/RelatedProducts";
import SectionBanner from "@/components/reusable/SectionBanner";
import ProtectedRoute from "@/components/reusable/ProtectedRoute";

const CartPage = () => {
  const [selectedProductId, setSelectedProductId] = useState(null);

  const handleProductSelect = (productId) => {
    setSelectedProductId(productId);
  };

  return (
    <ProtectedRoute>
      <div>
        <SectionBanner title="cart" />
        <CartTable onProductSelect={handleProductSelect} />
        <RelatedProducts id={selectedProductId} className="py-[120px]" />
      </div>
    </ProtectedRoute>
  );
};

export default CartPage;
