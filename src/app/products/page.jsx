import NewsLetter from "@/components/home/NewsLetter";
import AllProducts from "@/components/products/AllProducts";
import SectionBanner from "@/components/reusable/SectionBanner";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const ProductsPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Check if product-details query parameter exists
    const hasProductDetails = searchParams.has('product-details');
    const productId = searchParams.get('id');

    if (hasProductDetails && productId) {
      // Redirect to the product details page
      router.push(`/products/${productId}`);
    }
  }, [searchParams, router]);

  return (
    <div>
      <SectionBanner
        title="Products"
      />
      <AllProducts />
      <NewsLetter />
    </div>
  )
};

export default ProductsPage;