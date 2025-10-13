import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DynamicFavicon from "@/components/reusable/DynamicFavicon";
import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/TranslationContext";
import { LoginModalProvider } from "@/context/LoginModalContext";
import HomePage from "@/app/page";
import AboutPage from "@/app/about/page";
import BlogPage from "@/app/blog/page";
import BlogDetailsPage from "@/app/blog/[slug]/page";
import CartPage from "@/app/cart/page";
import CheckoutPage from "@/app/checkout/page";
import ContactPage from "@/app/contact/page";
import DynamicPage from "@/app/dynamic-page/[id]/page";
import OffersPage from "@/app/offers/page";
import ProductsPage from "@/app/products/page";
import ProductDetailsPage from "@/app/products/[id]/page";
import ProfilePage from "@/app/profile/page";
import ChangePasswordPage from "@/app/profile/change-password/page";
import VideosPage from "@/app/videos/page";
import WishlistPage from "@/app/wishlist/page";
import { Toaster } from "sonner";
import OfferDetails from "./app/offerdetails/OfferDetails";

const NotFound = () => (
  <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
    <div className="space-y-4">
      <h1 className="text-4xl font-bold text-gray-900">Page not found</h1>
      <p className="text-gray-600">The page you are looking for doesn\'t exist.</p>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <LoginModalProvider>
            <DynamicFavicon />
            <Navbar />
            <main className="min-h-screen">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/dynamic-page/:id" element={<DynamicPage />} />
                <Route path="/offers" element={<OffersPage />} />
                <Route path="/offers/:id" element={<OfferDetails />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/profile/change-password" element={<ChangePasswordPage />} />
                <Route path="/videos" element={<VideosPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </LoginModalProvider>
        </LanguageProvider>
      </AuthProvider>
      <Toaster position="bottom-right" />
    </BrowserRouter>
  );
}

export default App;
