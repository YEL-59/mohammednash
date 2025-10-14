'  '
import SectionBanner from "@/components/reusable/SectionBanner";
import ProductCard from "@/components/products/ProductCard";
import Title from "@/components/reusable/Title";
import NewsLetter from "@/components/home/NewsLetter";
import ProtectedRoute from "@/components/reusable/ProtectedRoute";
import axios from "axios";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";

const WishlistPage = () => {
  const { t } = useTranslation();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingProductId, setRemovingProductId] = useState(null);

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem("auth_user");

      if (token) {
        console.log("Fetching wishlist from API...");
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/wishlist`, {
          headers: {
            "Authorization": `Bearer ${JSON.parse(token).token}`,
          },
        });

        console.log("Wishlist API response:", res.data);

        // Handle the response format correctly
        if (res.data && res.data.status && Array.isArray(res.data.data)) {
          setWishlist(res.data.data);
        } else {
          console.warn("Unexpected API response format:", res.data);
          setWishlist([]);
        }
      } else {
        console.warn("No authentication token found");
        setWishlist([]);
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          toast.error(t("wishlist.pleaseLoginAgain"));
        } else if (error.response.status === 404) {
          toast.error(t("wishlist.wishlistServiceNotAvailable"));
        } else {
          toast.error(t("wishlist.failedToLoadWishlist"));
        }
      } else {
        toast.error(t("wishlist.networkError"));
      }
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    console.log("handleRemoveFromWishlist called with productId:", productId);
    setRemovingProductId(productId);

    try {
      const token = localStorage.getItem("auth_user");

      if (token) {
        console.log("Removing product from wishlist. Product ID:", productId);

        // Try different ways to send the data
        // Method 1: FormData
        const formData = new FormData();
        formData.append('product_id', productId.toString());

        // Also try sending as JSON
        const jsonData = {
          product_id: productId
        };

        console.log("Sending delete request with product_id:", productId);

        // Try with JSON first, if that doesn't work, try FormData
        let response;
        try {
          // Try JSON format
          response = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/wishlist-delete`,
            jsonData,
            {
              headers: {
                "Authorization": `Bearer ${JSON.parse(token).token}`,
                "Content-Type": "application/json",
              },
            }
          );
          console.log("JSON request successful");
        } catch (jsonError) {
          console.log("JSON request failed, trying FormData...");
          response = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/wishlist-delete`,
            formData,
            {
              headers: {
                "Authorization": `Bearer ${JSON.parse(token).token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );
          console.log("FormData request successful");
        }

        console.log("Delete API response:", response.data);

        // Check if the deletion was actually successful
        if (response.data.status === true) {
          if (response.data.message.includes('removed') || response.data.message.includes('deleted')) {
            toast.success(t("wishlist.productRemoved"));

            // Remove the item from local state immediately for better UX
            setWishlist(prev => prev.filter(item => item.product_id !== productId));

            // Dispatch event to update navbar wishlist count
            window.dispatchEvent(new Event('wishlistUpdated'));

            // Then refetch to confirm
            await fetchWishlist();
          } else if (response.data.message.includes('No items') || response.data.message.includes('not found')) {
            // The product wasn't found in wishlist, but we'll remove it from local state anyway
            console.warn("Product not found in wishlist, removing from local state");
            setWishlist(prev => prev.filter(item => item.product_id !== productId));
            toast.success(t("wishlist.productRemoved"));

            // Dispatch event to update navbar wishlist count
            window.dispatchEvent(new Event('wishlistUpdated'));
          } else {
            // Generic success message
            toast.success(t("wishlist.productRemoved"));
            await fetchWishlist();
          }
        } else {
          throw new Error(`API returned success: false - ${response.data.message}`);
        }
      } else {
        throw new Error("No authentication token found");
      }
    } catch (error) {
      if (error.response) {
        // Even if API fails, remove from local state for better UX
        setWishlist(prev => prev.filter(item => item.product_id !== productId));

        // Dispatch event to update navbar wishlist count
        window.dispatchEvent(new Event('wishlistUpdated'));

        if (error.response.status === 401) {
          toast.error(t("wishlist.pleaseLoginAgainUpdate"));
        } else if (error.response.status === 404) {
          toast.error(t("wishlist.wishlistDeleteEndpointNotFound"));
        } else if (error.response.status === 500) {
          toast.error(t("wishlist.serverErrorRemoving"));
        } else {
          toast.error(t("wishlist.failedToRemoveProduct"));
        }
      } else {
        toast.error(t("wishlist.networkErrorRemoving"));
      }
    } finally {
      setRemovingProductId(null);
    }
  };

  const handleWishlistChange = (productId, isInWishlist) => {
    console.log("Wishlist change detected:", { productId, isInWishlist });

    if (!isInWishlist) {
      handleRemoveFromWishlist(productId);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  if (loading) {
    return (
      <ProtectedRoute>
        <div>
          <SectionBanner title={t("wishlist.wishList")} />
          <div className="mt-[120px] mb-[120px]">
            <div className="container mx-auto p-4 md:p-8 font-inter">
              <Title title={t("wishlist.wishListTitle")} subtitle={t("wishlist.wishListSubtitle")} />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-[21.34px] gap-y-[32.01px] mt-[40px]">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-300 h-[300px] w-full rounded"></div>
                    <div className="bg-gray-200 h-4 mt-4 rounded"></div>
                    <div className="bg-gray-200 h-4 mt-2 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div>
        <SectionBanner title="wish list" />
        <div className="mt-[120px] mb-[120px]">
          <div className="container mx-auto p-4 md:p-8 font-inter">
            <Title title={t("wishlist.wishListTitle")} subtitle={t("wishlist.wishListSubtitle")} />

            {wishlist.length === 0 ? (
              <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                  <div className="text-7xl mb-4 flex justify-center items-center">
                    <Heart className="text-red-600 w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">{t("wishlist.emptyWishlist")}</h3>
                  <p className="text-gray-500 mb-6">
                    {t("wishlist.emptyWishlistDescription")}
                  </p>
                  <Link
                    href="/products"
                    className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary-dark transition-colors inline-block"
                  >
                    {t("wishlist.browseProducts")}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <p className="text-gray-600">
                    {wishlist.length} {wishlist.length === 1 ? t("wishlist.itemSingular") : wishlist.length === 2 ? t("wishlist.itemDual") : t("wishlist.itemPlural")} {t("wishlist.inYourWishlist")}
                  </p>
                  <Link
                    href="/products"
                    className="text-primary hover:underline"
                  >
                    {t("wishlist.continueShopping")}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-[21.34px] gap-y-[32.01px]">
                  {wishlist.map((product) => (
                    <div
                      key={product.id}
                      className={`transition-opacity duration-300 ${removingProductId === product.product_id ? 'opacity-50' : 'opacity-100'
                        }`}
                    >
                      <ProductCard
                        product={{
                          ...product,
                          id: product.product_id // Use product_id as the main id
                        }}
                        isWishlist={true}
                        onWishlistChange={handleWishlistChange}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <NewsLetter />
      </div>
    </ProtectedRoute>
  );
};

export default WishlistPage;