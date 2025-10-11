import { useParams, useLocation } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

// Components
import ProductDescription from "@/components/products/ProductDescription";
import ProductGallery from "@/components/products/ProductGallery";
import ProductInfo from "@/components/products/ProductInfo";
import SectionBanner from "@/components/reusable/SectionBanner";
import NewsLetter from "@/components/home/NewsLetter";
import RelatedProducts from "@/components/products/RelatedProducts";
import Loader from "@/components/reusable/Loader";

// Cache implementation
const productCache = new Map();

const ProductDetailsPage = () => {
  const { id } = useParams();
  const location = useLocation();

  // Get id from query parameter if available, otherwise use route parameter
  const searchParams = new URLSearchParams(location.search);
  const productId = searchParams.get('id') || id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProduct = useCallback(async () => {
    if (!productId) {
      setError("Product ID is required");
      setLoading(false);
      return;
    }

    // Check cache first
    const cacheKey = `product-${productId}`;
    const cached = productCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
      setProduct(cached.data);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/product-details`,
        { id: productId },
        {
          signal: controller.signal,
          timeout: 10000
        }
      );

      clearTimeout(timeoutId);

      if (res.data.status && res.data.data) {
        setProduct(res.data);
        // Update cache
        productCache.set(cacheKey, {
          data: res.data,
          timestamp: Date.now()
        });
      } else {
        throw new Error(res.data.message || "Failed to fetch product");
      }
    } catch (err) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.message || err.message || "Network error occurred"
        : err.message || "Something went wrong";

      setError(errorMessage);
      console.error("Product fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (loading) {
    return (
      <div className="container py-20 text-center">
        <Loader message="Loading product details..." size="lg" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-20 text-center">
        <div className="max-w-md mx-auto">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The product you're looking for doesn't exist."}</p>
          <button
            onClick={() => fetchProduct()}
            className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary-dark transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const galleryImages = product?.data?.gallery_images || [];
  const description = product?.data?.description || "";
  const shortDescription = product?.data?.short_description || "";
  const additionalDescription = product?.data?.additional_description || "";

  return (
    <div className="min-h-screen">
      {/* Page Banner */}
      <SectionBanner
        title={product.data.product_name}
        subtitle="Product details"
      />

      {/* Main Product Section */}
      <div className="container px-12 md:px-5 mt-10 ">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Images */}
          <div className=" top-4 self-start mt-20">
            <ProductGallery gallery={galleryImages} />
          </div>

          {/* Product Info */}
          <div className="mt-8 md:mt-20">
            <ProductInfo product={product} />
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-16 lg:mt-24 mb-16 lg:mb-24">
          <ProductDescription
            description={description}
            short_description={shortDescription}
            additional_description={additionalDescription}
            productId={productId}
          />
        </div>
      </div>

      {/* Related Products */}
      <div className="pt-16 lg:pt-24 bg-white">
        <RelatedProducts
          productId={productId}
          categoryId={product.data?.category_id}
        />
      </div>

      {/* Newsletter */}
      <div className="bg-white">
        <NewsLetter />
      </div>
    </div>
  );
};

export default ProductDetailsPage;