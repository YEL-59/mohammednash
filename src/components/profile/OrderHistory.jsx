

import { useState, useEffect } from "react";
import OrderCard from "./OrderCard";
import Loader from "../reusable/Loader";
import { useTranslation } from "react-i18next";

export default function OrderHistory() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderHistory = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const authUser = localStorage.getItem('auth_user');
        if (!authUser) {
          throw new Error(t("profile.pleaseLoginToViewOrders"));
        }

        const token = JSON.parse(authUser);
        if (!token?.token) {
          throw new Error(t("profile.authTokenNotFound"));
        }

        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/order-history/product`;
        console.log("Fetching from:", apiUrl);

        const response = await fetch(apiUrl, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token.token}`,
            "Content-Type": "application/json",
          },
        });

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const textResponse = await response.text();
          console.error("Non-JSON response:", textResponse.substring(0, 200));

          if (response.status === 401) {
            throw new Error(t("profile.authFailed"));
          } else if (response.status === 404) {
            throw new Error(t("profile.orderHistoryNotFound"));
          } else {
            throw new Error(t("profile.serverError", { status: response.status, statusText: response.statusText }));
          }
        }

        const result = await response.json();

        if (response.ok && result.status) {
          const sortedOrders = result.data.sort((a, b) => b.id - a.id);
          setOrders(sortedOrders);
        } else {
          throw new Error(result.message || t("profile.failedToFetchOrders"));
        }
      } catch (error) {
        console.error("Error fetching order history:", error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrderHistory();
  }, []);

  const transformOrderData = (apiOrder) => {
    const getStatusProgress = (status) => {
      switch (status?.toLowerCase()) {
        case 'pending':
          return "33.33%";
        case 'confirmed':
          return "33.33%";
        case 'shipped':
          return "66.66%";
        case 'completed':
          return "100%";
        case 'cancelled':
          return "0%";
        default:
          return "33.33%";
      }
    };

    const getStatusColor = (status) => {
      switch (status?.toLowerCase()) {
        case 'completed':
          return "text-green-600 bg-green-50";
        case 'shipped':
          return "text-blue-600 bg-blue-50";
        case 'confirmed':
          return "text-purple-600 bg-purple-50";
        case 'pending':
          return "text-yellow-600 bg-yellow-50";
        case 'cancelled':
          return "text-red-600 bg-red-50";
        default:
          return "text-gray-600 bg-gray-50";
      }
    };

    const firstItem = apiOrder.items?.[0] || {};

    let productImage = "/default-product.png";
    if (firstItem.thumbnail) {
      if (firstItem.thumbnail.startsWith('http')) {
        productImage = firstItem.thumbnail;
      } else {
        productImage = `${import.meta.env.VITE_API_BASE_URL}/${firstItem.thumbnail}`;
      }
    }

    let orderDate;
    if (apiOrder.created_at) {
      orderDate = new Date(apiOrder.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else {
      orderDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }

    return {
      id: apiOrder.id,
      orderId: `#${apiOrder.order_number}`,
      orderDate: orderDate,
      totalAmount: `KD ${apiOrder.total_amount || 0}`,
      productImage: productImage,
      productName: firstItem.name || "Product",
      productWeight: firstItem.weight || "Weight: N/A",
      shippingLocation: apiOrder.billing?.state || "Unknown",
      shippingAddress: `${apiOrder.billing?.address || ""}, ${apiOrder.billing?.town || ""}, ${apiOrder.billing?.state || ""}, ${apiOrder.billing?.zipcode || ""}`.trim(),
      statusProgress: getStatusProgress(apiOrder.status),
      statusColor: getStatusColor(apiOrder.status),
      status: apiOrder.status?.toUpperCase() || "PENDING",
      itemsCount: apiOrder.items?.length || 0,
      apiData: apiOrder
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader message={t("profile.loadingOrderHistory")} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{t("profile.unableToLoadOrders")}</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium shadow-sm"
            >
              {t("common.tryAgain")}
            </button>
            {error.includes("log in") && (
              <button
                onClick={() => window.location.href = '/login'}
                className="bg-[#D4AF37] text-white px-6 py-3 rounded-lg hover:bg-[#B8941F] transition-all duration-200 font-medium shadow-sm"
              >
                {t("auth.login")}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-full flex items-center justify-center shadow-sm">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">{t("profile.noOrdersYet")}</h3>
          <p className="text-gray-600 mb-8 text-lg">{t("profile.startShoppingMessage")}</p>
          <button
            onClick={() => window.location.href = '/products'}
            className="bg-[#D4AF37] text-white px-8 py-4 rounded-lg hover:bg-[#B8941F] transition-all duration-200 font-semibold text-lg shadow-md hover:shadow-lg"
          >
            {t("profile.browseProducts")}
          </button>
        </div>
      </div>
    );
  }

  const transformedOrders = orders.map(transformOrderData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("profile.totalOrders")}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("profile.completed")}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {orders.filter(order => order.status?.toLowerCase() === 'completed').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("profile.inProgress")}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {orders.filter(order => ['pending', 'confirmed', 'shipped'].includes(order.status?.toLowerCase())).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("profile.cancelled")}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {orders.filter(order => order.status?.toLowerCase() === 'cancelled').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          {transformedOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      </div>
    </div>
  );
}