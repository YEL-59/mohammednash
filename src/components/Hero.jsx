import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import useFetch from "@/hooks/use-fetch";
import { useTranslation } from "react-i18next";

export default function Hero() {
  const { data, loading, error } = useFetch("/get-banner");
  const [searchParams] = useSearchParams();
  const { t, i18n } = useTranslation();
  const lang = searchParams.get("lang") || i18n.language;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const isArabic = i18n.language === "ar";

  // Get banner images from API response with fallback
  const bannerImages = data?.data?.image_paths || [];

  // Dynamic titles and subtitles based on API data
  const bannerTitles = [
    data?.data?.banner_title || t("home.heroTitle"),
  ];

  const bannerSubtitles = [
    data?.data?.banner_subtitle || t("home.heroSubtitle"),
  ];

  // Auto slide functionality
  useEffect(() => {
    if (!isAutoPlaying || bannerImages.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
    }, 5000); // 5 seconds for better UX

    return () => clearInterval(interval);
  }, [bannerImages.length, isAutoPlaying]);

  // Handle dot click
  const handleDotClick = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false); // Pause auto-play when user manually changes slide

    // Resume auto-play after 10 seconds
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (bannerImages.length === 0) return;

      if (e.key === "ArrowLeft") {
        setCurrentSlide((prev) => (prev - 1 + bannerImages.length) % bannerImages.length);
        setIsAutoPlaying(false);
      } else if (e.key === "ArrowRight") {
        setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
        setIsAutoPlaying(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bannerImages.length]);

  // Show loading state
  if (loading) {
    return (
      <section className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse">
          <img src="/logo1.png" alt={t("common.loading")} className="w-[250px] md:w-[400px]" />
        </div>
      </section>
    );
  }

  // Show error state
  if (error) {
    return (
      <section className="bg-gray-900 flex items-center justify-center text-white min-h-screen">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">{t("errors.bannerLoadFailed")}</p>
          <p className="text-gray-400">{error.message || t("errors.tryAgainLater")}</p>
        </div>
      </section>
    );
  }

  // Show loader if banner title is missing after data fetch
  if (!loading && !error && !data?.data?.banner_title) {
    return (
      <section className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse">
          <img src="/logo1.png" alt={t("common.loading")} className="w-[250px] md:w-[400px]" />
        </div>
      </section>
    );
  }

  // Show fallback when no images available
  if (bannerImages.length === 0) {
    return (
      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center text-white min-h-screen">
        <div className="container px-4 md:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">{bannerTitles[0]}</h1>
          <p className="text-xl md:text-2xl text-gray-300">{bannerSubtitles[0]}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-cover bg-center flex items-center justify-center text-white pt-10 md:py-20 min-h-screen relative overflow-hidden">
      {/* Background Image Slider */}
      {bannerImages.map((image, index) => (
        <div
          key={`slide-${index}`}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
          style={{
            backgroundImage: `url(${image})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover'
          }}
          role="img"
          aria-label={`Banner slide ${index + 1}`}
        />
      ))}

      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50"></div>

      <div className="container w-full px-4 md:px-6 lg:px-8 relative z-10">
        <div className={`flex flex-col lg:flex-row lg:justify-between lg:items-end gap-8 lg:gap-0 relative min-h-[600px] lg:min-h-auto ${isArabic ? "lg:flex-row-reverse" : ""}`}>
          {/* Left Content */}

        </div>
      </div>
      {/* Dot Indicators - absolutely positioned bottom-6, centered */}
      <div
        className={`flex justify-center items-center gap-3 absolute left-1/2 -translate-x-1/2 bottom-20 z-20 ${isArabic ? "flex-row-reverse" : ""}`}
        role="tablist"
        aria-label="Banner slides"
      >
        {bannerImages.map((_, index) => (
          <button
            key={`dot-${index}`}
            onClick={() => handleDotClick(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-transparent ${index === currentSlide
              ? 'bg-white scale-125 shadow-lg'
              : 'bg-white/50 hover:bg-white/70 hover:scale-110'
              }`}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentSlide ? "true" : "false"}
            role="tab"
          />
        ))}
      </div>

      {/* Add custom animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fadeIn 0.8s ease-out;
        }

        .animate-fade-in-delay {
          animation: fadeIn 0.8s ease-out 0.2s both;
        }
      `}</style>
    </section>
  );
}