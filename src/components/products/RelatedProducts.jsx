
import SwiperCarousel from "../reusable/SwiperCarousel";
import ProductCard from "./ProductCard";
import { useState, useEffect } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";

const RelatedProducts = ({ className, id }) => {
  console.log("Related Products ID:", id);
  const { t } = useTranslation();
  const [relatedProducts, setRelatedProducts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      // Don't fetch if no ID is provided
      if (!id) {
        setRelatedProducts(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/related-product`,
          { id }
        );
        setRelatedProducts(res.data);
      } catch (err) {
        setError(err.message || "Something went wrong");
        setRelatedProducts(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Don't render anything if no ID is provided
  if (!id) {
    return null;
  }

  if (loading) {
    return <div className="container py-20">{t("common.loading")}</div>;
  }

  if (error) {
    return <div className="container py-20 text-red-500">{error}</div>;
  }

  // Don't render if no related products
  if (!relatedProducts || !relatedProducts.data || relatedProducts.data.length === 0) {
    return null;
  }

  return (
    <SwiperCarousel
      title={t("products.relatedProductsTitle")}
      subtitle={t("products.relatedProductsSubtitle")}
      items={relatedProducts.data}
      slidesPerView={4}
      className={className}
      //   viewAllLink="/products"
      renderSlide={(product) => <ProductCard product={product} />}
    />
  );
};

export default RelatedProducts;
