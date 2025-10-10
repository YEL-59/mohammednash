
import { useState, useEffect, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ModalManager from "./reusable/ModalManager";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import { useLanguage } from "@/context/TranslationContext";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import useFetch from "@/hooks/use-fetch";
import LanguageSwitcher from "./reusable/LanguageSwitcher";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const navLinks = [
  { href: "/", labelKey: "home" },
  { href: "/about", labelKey: "aboutUs" },
  { href: "/products", labelKey: "products" },
  { href: "/videos", labelKey: "videos" },
  { href: "/offers", labelKey: "offers" },
  { href: "/blog", labelKey: "blog" },
  { href: "/contact", labelKey: "contact" },
];

const languages = [
  { code: "EN", label: "English", flag: "🇺🇸" },
  { code: "AR", label: "العربية السعودية", flag: "🇸🇦" },
];

const PRIMARY_COLOR = "#CFA54B";
const PRIMARY_LIGHT = "#222222";
const PRIMARY_DARK = "#B8944A";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const { pathname } = useLocation();
  const { user, logout, updateUser } = useAuth();
  const { openLoginModal } = useLoginModal();
  const { data: logoData, loading: logoLoading } = useFetch("/get-logo");
  const {
    currentLanguage,
    setCurrentLanguage,
    translateContent,
    isTranslating,
    languages
  } = useLanguage();



  const getWishlistCount = async () => {
    if (typeof window === 'undefined' || !user) return 0;

    try {
      const token = localStorage.getItem("auth_user");

      if (!token) return 0;

      const res = await axios.get(`${API_BASE_URL}/wishlist`, {
        headers: {
          "Authorization": `Bearer ${JSON.parse(token).token}`,
        },
      });

      console.log("Wishlist API response:", res.data);

      // Handle the response format correctly
      if (res.data && res.data.status && Array.isArray(res.data.data)) {
        return res.data.data.length;
      } else {
        console.warn("Unexpected API response format:", res.data);
        return 0;
      }
    } catch (error) {
      return 0;
    }
  };

  const getCartCount = async () => {
    if (typeof window === 'undefined' || !user) {
      return 0;
    }

    try {
      const token = localStorage.getItem("auth_user");

      if (!token) {
        return 0;
      }

      const res = await axios.get(`${API_BASE_URL}/cart-items`, {
        headers: {
          "Authorization": `Bearer ${JSON.parse(token).token}`,
        },
      });

      console.log("Cart API response:", res.data);

      // Handle the response format correctly - count unique products only
      if (res.data && res.data.status && Array.isArray(res.data.data)) {
        return res.data.data.length; // This counts unique products, not total quantity
      } else {
        console.warn("Unexpected Cart API response format:", res.data);
        return 0;
      }
    } catch (error) {
      console.error("Cart API error:", error);
      return 0;
    }
  };
  // Create a language map for compatibility
  const languageMap = languages.reduce((acc, lang) => {
    acc[lang.code.toUpperCase()] = lang.name;
    return acc;
  }, {});

  const t = (key) => {
    const translations = {
      home: "Home",
      aboutUs: "About Us",
      contact: "Contact",
      products: "Products",
      offers: "Offers",
      blog: "Blog",
      videos: "Videos",
      wishlist: "Wishlist",
      login: "Login",
      logout: "Logout",
      profile: "Profile",
      orders: "Orders",
      cart: "Cart"
    };
    return translations[key] || key;
  };

  const isInitialized = true;
  const currentLanguageCode = currentLanguage.code.toUpperCase();

  useEffect(() => {
    const loadCartCount = async () => {
      try {
        const count = await getCartCount();
        setCartCount(count);
      } catch (error) {
        setCartCount(0);
      }
    };

    loadCartCount();

    const handleStorageChange = (e) => {
      if (e.key === "cart") {
        loadCartCount();
      }
    };

    const handleCartUpdate = () => {
      loadCartCount();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [user]); // Add user dependency to reload cart when user changes

  useEffect(() => {
    const loadWishlistCount = async () => {
      try {
        const count = await getWishlistCount();
        setWishlistCount(count);
      } catch (error) {
        setWishlistCount(0);
      }
    };

    if (user) {
      loadWishlistCount();
    } else {
      setWishlistCount(0);
    }

    const handleWishlistUpdate = () => {
      if (user) {
        loadWishlistCount();
      } else {
        setWishlistCount(0);
      }
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, [user]);


  // Sync current user with auth user
  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  // Handle profile updates
  useEffect(() => {
    const handleProfileUpdate = async (event) => {
      if (event.detail && event.detail.updatedData) {
        const updatedData = event.detail.updatedData;

        // Update current user state immediately for UI
        const updatedUser = {
          ...currentUser,
          name: `${updatedData.first_name} ${updatedData.last_name}`,
          first_name: updatedData.first_name,
          last_name: updatedData.last_name,
          email: updatedData.email,
          phone: updatedData.phone,
          address: updatedData.address,
          town: updatedData.town,
          profile_photo: updatedData.profile_photo
        };

        setCurrentUser(updatedUser);

        // Update auth context if available
        if (updateUser) {
          updateUser(updatedUser);
        }

        // Update localStorage auth_user
        try {
          const authUser = JSON.parse(localStorage.getItem('auth_user'));
          if (authUser) {
            const updatedAuthUser = {
              ...authUser,
              user: updatedUser
            };
            localStorage.setItem('auth_user', JSON.stringify(updatedAuthUser));
          }
        } catch (error) {
          console.error('Error updating auth user in localStorage:', error);
        }
      }
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, [currentUser, updateUser]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleLanguageChange = (langCode) => {
    const selectedLanguage = languages.find(lang => lang.code === langCode.toLowerCase());
    if (selectedLanguage) {
      setCurrentLanguage(selectedLanguage);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
  };

  const isActiveLink = (href) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-[100] w-full border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 font-inter">
        <div className="container mx-auto flex h-16 md:h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            to="/"
            className="hover:opacity-80 transition-all relative z-[60]"
            style={{
              color: isMobileMenuOpen ? "white" : PRIMARY_COLOR,
              textShadow: isMobileMenuOpen
                ? "0 2px 4px rgba(0,0,0,0.3)"
                : "none",
            }}
          >
            {logoLoading ? (
              <div className="w-24 h-8 sm:w-32 sm:h-10 md:w-40 md:h-12 lg:w-48 lg:h-14 bg-gray-300 animate-pulse rounded"></div>
            ) : logoData?.data?.logo ? (
              <img
                src={logoData.data.logo}
                alt="Allurdevine Logo"
                className="h-8 w-auto sm:h-10 md:h-12 lg:h-14 object-contain"
              />
            ) : (
              <span className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold">
                Allurdevine
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center relative z-[150]">
            <ul className="flex items-center gap-6 lg:gap-8">
              {navLinks.map((link) => {
                const isActive = isActiveLink(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className={`font-medium transition-all duration-300 relative py-2 px-1 group ${isActive ? "text-[#CFA54B]" : "text-zinc-900"
                        }`}
                    >
                      {isInitialized ? t(link.labelKey) : link.labelKey}
                      <span
                        className={`absolute bottom-0 left-0 h-0.5 bg-[#CFA54B] transition-all duration-300 ${isActive ? "w-full" : "w-0 group-hover:w-full"
                          }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 sm:gap-4 relative z-[150]">
            {/* Language Selector Desktop */}
            <div className="hidden md:block relative z-10">
              <Suspense fallback={<div>Loading...</div>}>
                <LanguageSwitcher variant="ghost" />
              </Suspense>
            </div>

            {/* Desktop Action Icons */}
            <div className="hidden sm:flex items-center gap-3 lg:gap-4">

              {user ? (
                <Link
                  to="/wishlist"
                  className="relative hover:opacity-80"
                  aria-label="Wishlist"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: PRIMARY_COLOR }}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              ) : (
                <button
                  onClick={() => {
                    openLoginModal();
                  }}
                  className="relative hover:opacity-80"
                  aria-label="Wishlist"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: PRIMARY_COLOR }}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </button>
              )}
              {user ? (
                <Link
                  to="/cart"
                  className="relative hover:opacity-80"
                  aria-label="Shopping Cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: PRIMARY_COLOR }}
                    >
                      {cartCount}
                    </span>
                  )}
                </Link>
              ) : (
                <button
                  onClick={() => {
                    openLoginModal();
                  }}
                  className="relative hover:opacity-80"
                  aria-label="Shopping Cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: PRIMARY_COLOR }}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* User Login / Dropdown */}
            {currentUser ? (
              <DropdownMenu className="cursor-pointer font-inter relative z-[200]">
                <DropdownMenuTrigger asChild>
                  <div className="cursor-pointer">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={currentUser?.profile_photo} alt={currentUser.name} />
                      <AvatarFallback>
                        {currentUser.name?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 mt-2 bg-white text-heading font-inter z-[200]">
                  <DropdownMenuLabel>
                    <div className="text-sm font-medium">{currentUser.name}</div>
                    <div className="text-xs text-muted-foreground">{currentUser.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link to="/profile" className="flex items-center gap-2">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <ModalManager />
            )}

            {/* Mobile Icons and Menu Toggle */}
            <div className="flex items-center gap-2 xl:hidden relative z-[160]">
              {/* Mobile Search Icon */}
              <Button
                variant="ghost"
                size="icon"
                aria-label="Search"
                className="sm:hidden hover:opacity-80 relative z-[60]"
                style={{ color: isMobileMenuOpen ? "white" : "#18181b" }}
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Mobile Cart Icon */}
              {user ? (
                <Button asChild variant="ghost" size="icon" aria-label="Shopping Cart" style={{ color: isMobileMenuOpen ? "white" : "#18181b" }} className="sm:hidden relative z-[60] hover:opacity-80">
                  <Link to="/cart" className="inline-flex items-center justify-center relative">
                    <ShoppingCart className="h-5 w-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: PRIMARY_COLOR }}>
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Shopping Cart"
                  style={{ color: isMobileMenuOpen ? "white" : "#18181b" }}
                  className="sm:hidden relative z-[60] hover:opacity-80"
                  onClick={() => {
                    openLoginModal();
                  }}
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: PRIMARY_COLOR }}>
                      {cartCount}
                    </span>
                  )}
                </Button>
              )}


              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="relative z-[80] p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                style={{
                  backgroundColor: isMobileMenuOpen
                    ? "rgba(255,255,255,0.95)"
                    : "transparent",
                  color: isMobileMenuOpen ? PRIMARY_COLOR : "#18181b",
                  border: isMobileMenuOpen ? `2px solid ${PRIMARY_COLOR}` : "none",
                }}
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6 font-bold" strokeWidth={3} />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-[70] xl:hidden transition-all duration-500 ease-in-out font-inter ${isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
          }`}
        onClick={closeMobileMenu}
      >
        {/* Background Overlay */}
        <div
          className={`absolute inset-0 backdrop-blur-md transition-all duration-500 ${isMobileMenuOpen ? "scale-100" : "scale-95"
            }`}
          style={{
            background: `linear-gradient(135deg, ${PRIMARY_COLOR}F5, ${PRIMARY_DARK}F0, #A6833AF0)`,
          }}
        />

        {/* Menu Content */}
        <div
          className={`relative h-full overflow-y-auto flex flex-col text-white transition-all duration-700 delay-200 px-4 sm:px-6 py-4 ${isMobileMenuOpen ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with Close Button */}
          <div className="flex justify-end items-center mb-6 pt-2">
            <Button
              variant="ghost"
              size="icon"
              className="p-3 bg-white/20 backdrop-blur-sm rounded-full border border-white/30 text-white hover:bg-white/30 transition-all"
              onClick={closeMobileMenu}
            >
              <X className="h-6 w-6" strokeWidth={2.5} />
            </Button>
          </div>

          {/* Navigation Links */}
          <nav className="mb-6">
            <ul className="space-y-2 sm:space-y-3 max-w-max">
              {navLinks.map((link, index) => {
                const isActive = isActiveLink(link.href);
                return (
                  <li
                    key={link.href}
                    className={`transition-all duration-500 ${isMobileMenuOpen ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"
                      }`}
                    style={{ transitionDelay: `${300 + index * 60}ms` }}
                  >
                    <Link
                      to={link.href}
                      onClick={closeMobileMenu}
                      className={`block text-xl sm:text-2xl font-bold transition-all duration-300 hover:scale-105 py-2 sm:py-3 px-4 sm:px-6 rounded-lg relative group ${isActive ? "scale-105" : ""
                        }`}
                      style={{ color: isActive ? PRIMARY_LIGHT : "#ffffff" }}
                      onTouchStart={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)";
                        }
                      }}
                      onTouchEnd={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      {t(link.labelKey)}
                      <span
                        className={`absolute bottom-1 left-1/2 transform -translate-x-1/2 h-0.5 bg-white transition-all duration-300 ${isActive ? "w-24" : "w-0 group-hover:w-8"
                          }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Action Buttons Grid */}
          <div
            className={`flex gap-3 mb-6 justify-start transition-all duration-500 ${isMobileMenuOpen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            style={{ transitionDelay: "700ms" }}
          >
            {user ? (
              <Link
                to="/wishlist"
                className="flex flex-col items-center justify-center gap-1 h-16 w-24 bg-white/15 border rounded-lg border-white/40 text-white hover:bg-white/25 transition-all active:scale-95"
              >
                <Heart className="h-4 w-4" />
                <span className="text-xs font-medium">{isInitialized ? t("wishlist") : "Wishlist"}</span>
              </Link>
            ) : (
              <button
                onClick={() => {
                  openLoginModal();
                  closeMobileMenu();
                }}
                className="flex flex-col items-center justify-center gap-1 h-16 w-24 bg-white/15 border rounded-lg border-white/40 text-white hover:bg-white/25 transition-all active:scale-95"
              >
                <Heart className="h-4 w-4" />
                <span className="text-xs font-medium">{isInitialized ? t("wishlist") : "Wishlist"}</span>
              </button>
            )}

            <div className="h-16 w-24">
              <Suspense fallback={<div>Loading...</div>}>
                <LanguageSwitcher
                  variant="outline"
                  size="sm"
                  className="flex flex-col items-center gap-1 h-full w-full bg-white/15 border-white/40 text-white hover:bg-white/25 backdrop-blur-sm transition-all active:scale-95"
                  showLabel={false}
                />
              </Suspense>
            </div>
          </div>

          {/* Login Button */}
          <div
            className={`transition-all duration-500 ${isMobileMenuOpen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            style={{ transitionDelay: "800ms" }}
          >
            <Button
              size="default"
              className="font-bold px-8 py-2 text-sm rounded-md shadow-xl hover:shadow-2xl transition-all active:scale-95"
              style={{
                backgroundColor: "white",
                color: PRIMARY_COLOR,
              }}
              onClick={() => {
                openLoginModal();
                closeMobileMenu();
              }}
            >
              {isInitialized ? t("login") : "Login"}
            </Button>
          </div>

          <div className="h-4" />

          {/* Decorative Elements */}
          <div className="absolute top-20 left-4 w-12 h-12 bg-white/10 rounded-full blur-xl animate-pulse" />
          <div
            className="absolute bottom-20 right-4 w-16 h-16 bg-white/5 rounded-full blur-2xl animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>
      </div>
    </>
  );
}
