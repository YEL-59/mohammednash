import { useState, useEffect } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Title from "../reusable/Title";
import useFetch from "@/hooks/use-fetch";
import Skeleton from "react-loading-skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function ReviewsCarousel() {
  const { t } = useTranslation();
  const { data: reviews, loading, error } = useFetch("/get-admin/review");
  console.log("Reviews Data:", reviews);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Safely get reviews data or default to empty array
  const reviewData = reviews?.data || [];

  // Auto-rotate reviews every 6 seconds (always loop)
  useEffect(() => {
    if (loading || error || reviewData.length === 0) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [loading, error, currentIndex, isMobile, isTablet, reviewData.length]);

  const handleNext = () => {
    setDirection(0);
    if (isMobile) {
      setCurrentIndex((prev) => (prev + 1) % reviewData.length);
    } else if (isTablet) {
      setCurrentIndex((prev) => (prev + 1) % reviewData.length);
    } else {
      setCurrentIndex((prev) => (prev + 1) % reviewData.length);
    }
  };

  const handlePrev = () => {
    setDirection(1);
    if (isMobile) {
      setCurrentIndex((prev) => (prev - 1 + reviewData.length) % reviewData.length);
    } else if (isTablet) {
      setCurrentIndex((prev) => (prev - 1 + reviewData.length) % reviewData.length);
    } else {
      setCurrentIndex((prev) => (prev - 1 + reviewData.length) % reviewData.length);
    }
  };

  // Calculate visible reviews based on device type
  const getVisibleReviews = () => {
    if (loading || error) return [];
    if (isMobile) {
      return reviewData.length > 0 ? [reviewData[currentIndex]] : [];
    }
    if (isTablet) {
      // For tablet, show 2 reviews
      return [
        reviewData[currentIndex % reviewData.length],
        reviewData[(currentIndex + 1) % reviewData.length]
      ];
    }
    // For desktop, show exactly 3 reviews with looping
    return [
      reviewData[currentIndex % reviewData.length],
      reviewData[(currentIndex + 1) % reviewData.length],
      reviewData[(currentIndex + 2) % reviewData.length]
    ];
  };

  const visibleReviews = getVisibleReviews();

  // Animation variants
  const cardVariants = {
    enter: (direction) => ({
      x: direction === 0 ? 100 : -100,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction) => ({
      x: direction === 0 ? -100 : 100,
      opacity: 0,
      scale: 0.9,
    }),
  };

  // Loading state
  if (loading) {
    return (
      <section className="bg-gradient-to-br from-[#F8DAB0] to-[#F5C989] py-8 lg:py-12">
        <div className="container px-4 mx-auto">
          <div className="text-start mb-8 md:mb-16">
            <Title title="Customer Reviews" />
            <p className="text-base md:text-lg text-gray-600 mt-2 md:mt-4 max-w-2xl">
              Discover what our valued customers have to say about their experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 md:p-6 lg:p-8 shadow-lg border border-white/50">
                <Skeleton height={200} className="rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Error state
  if (error) {
    return (
      <section className=" py-12 md:py-16 lg:py-20">
        <div className="container px-4 mx-auto flex flex-col items-center text-center">
          <Title title="Our" subtitle={"Testimonials"} />
          <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
            "Read our testimonials to see how our skincare products have<br />
            transformed lives. Discover why customers love and trust our brand."
          </p>

        </div>
      </section>
    );
  }

  // No reviews state
  if (reviewData.length === 0) {
    return (
      <section className=" py-12 md:py-16 lg:py-20">
        <div className="container px-4 mx-auto flex flex-col items-center text-center">
          <Title title="Our" subtitle={"Testimonials"} />
          <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
            "Read our testimonials to see how our skincare products have<br />
            transformed lives. Discover why customers love and trust our brand."
          </p>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 max-w-md mx-auto mt-6 md:mt-8 shadow-lg border border-white/50">
            <p className="text-gray-600 text-base md:text-lg">
              Be the first to share your experience!
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 md:py-10 lg:py-12 relative overflow-hidden">
      <div className="container px-4 mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8 md:mb-12 lg:mb-16 gap-4 md:gap-6">
          <Title title={t("home.our")} subtitle={t("home.testimonials")} />
          <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
            {t("home.testimonialsDescription")}
          </p>
        </div>

        {/* Reviews Container */}
        <div className="relative">
          {/* Desktop & Tablet Layout */}
          <div className="hidden md:block">
            <div className={`grid gap-4 md:gap-6 lg:gap-8 ${isTablet ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 lg:grid-cols-3'
              }`}>
              <AnimatePresence mode="popLayout" custom={direction}>
                {visibleReviews.map((review, index) => (
                  <motion.div
                    key={`${review.id}-${currentIndex}-${index}`}
                    custom={direction}
                    variants={cardVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.4 },
                      scale: { duration: 0.4 }
                    }}
                    layout
                  >
                    <motion.div
                      className={`bg-white/90 backdrop-blur-sm rounded-[1px] p-4 md:p-6 lg:p-8 shadow-2xl border border-white/50 relative overflow-hidden h-full flex flex-col transition-all duration-500 ${!isMobile && !isTablet && index === 1
                        ? "scale-105 shadow-2xl z-10 ring-2 ring-[#cfa54b]/20"
                        : "scale-95 opacity-90 hover:scale-100 hover:opacity-100"
                        }`}
                      whileHover={{ y: -8, transition: { duration: 0.3 } }}
                    >
                      {/* Quote Icon */}
                      <div className="absolute top-4 md:top-6 right-4 md:right-6 opacity-10">
                        <Quote className="w-12 h-12 md:w-16 md:h-16 text-[#cfa54b]" />
                      </div>

                      {/* Profile Section */}
                      <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                        <div className="relative">
                          <img
                            src={review.photo}
                            alt={review.name}
                            className="w-12 h-12 md:w-16 md:h-16 rounded-2xl object-cover border-2 border-[#cfa54b]/20 shadow-lg"
                            loading="lazy"
                          />
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 md:w-6 md:h-6 bg-[#cfa54b] rounded-full border-2 border-white flex items-center justify-center">
                            <div className="w-1 h-1 md:w-2 md:h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg md:text-xl text-gray-900 font-inter mb-1">
                            {review.name}
                          </h3>
                        </div>
                      </div>

                      {/* Review Text */}
                      <div className="mb-4 md:mb-6 flex-1">
                        <p className="text-gray-700 leading-relaxed font-inter text-sm md:text-base lg:text-lg">
                          "{review.review_content}"
                        </p>
                      </div>

                      {/* Star Rating */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 md:w-5 md:h-5 ${i < review.rating_point
                                ? "fill-[#FFD700] text-[#FFD700] drop-shadow-sm"
                                : "text-gray-300"
                                }`}
                            />
                          ))}
                          <span className="ml-2 text-xs md:text-sm font-semibold text-gray-600">
                            ({review.rating_point}.0)
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 font-medium">
                          {t('home.verified')}
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Arrow controls at bottom right */}
            <div className="flex justify-end gap-2 mt-6">
              <Button
                onClick={handlePrev}
                variant="outline"
                size="icon"
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
              </Button>
              <Button
                onClick={handleNext}
                variant="outline"
                size="icon"
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label="Next review"
              >
                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
              </Button>
            </div>
          </div>

          {/* Mobile: Single slide with animation */}
          <div className="md:hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`${visibleReviews[0]?.id}-mobile`}
                custom={direction}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5 }}
                className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 md:p-6 lg:p-8 shadow-2xl border border-white/50 relative overflow-hidden"
              >
                {/* Quote Icon */}
                <div className="absolute top-4 right-4 opacity-10">
                  <Quote className="w-12 h-12 text-[#cfa54b]" />
                </div>

                {/* Profile Section */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative">
                    <img
                      src={visibleReviews[0]?.photo}
                      alt={visibleReviews[0]?.name}
                      className="w-12 h-12 rounded-2xl object-cover border-2 border-[#cfa54b]/20 shadow-lg"
                      loading="lazy"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#cfa54b] rounded-full border-2 border-white flex items-center justify-center">
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900 font-inter mb-1">
                      {visibleReviews[0]?.name}
                    </h3>
                    <p className="text-xs text-[#cfa54b] font-medium font-inter">
                      {visibleReviews[0]?.profession}
                    </p>
                  </div>
                </div>

                {/* Review Text */}
                <div className="mb-4">
                  <p className="text-gray-700 leading-relaxed font-inter text-sm md:text-base">
                    "{visibleReviews[0]?.review_content}"
                  </p>
                </div>

                {/* Star Rating */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < visibleReviews[0]?.rating_point
                          ? "fill-[#FFD700] text-[#FFD700] drop-shadow-sm"
                          : "text-gray-300"
                          }`}
                      />
                    ))}
                    <span className="ml-2 text-xs font-semibold text-gray-600">
                      ({visibleReviews[0]?.rating_point}.0)
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 font-medium">
                    {t('home.verified')}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Arrow controls for mobile at bottom right */}
            <div className="flex justify-end gap-2 mt-4">
              <Button
                onClick={handlePrev}
                variant="outline"
                size="icon"
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label="Previous review"
              >
                <ChevronRight className="w-4 h-4 text-[#cfa54b]" />
              </Button>
              <Button
                onClick={handleNext}
                variant="outline"
                size="icon"
                className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label="Next review"
              >
                <ChevronRight className="w-4 h-4 text-[#cfa54b]" />
              </Button>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        {/* <div className="text-center mt-8 md:mt-12 lg:mt-16">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 sm:gap-6 md:gap-8 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-4 md:px-8 md:py-4 shadow-lg border border-white/50 w-full max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-xl md:text-2xl font-bold text-[#cfa54b]">4.9/5</div>
              <div className="text-xs md:text-sm text-gray-600">Average Rating</div>
            </div>
            <div className="hidden sm:block w-px h-6 md:h-8 bg-gray-300"></div>
            <div className="text-center">
              <div className="text-xl md:text-2xl font-bold text-[#cfa54b]">2K+</div>
              <div className="text-xs md:text-sm text-gray-600">Happy Customers</div>
            </div>
            <div className="hidden sm:block w-px h-6 md:h-8 bg-gray-300"></div>
            <div className="text-center">
              <div className="text-xl md:text-2xl font-bold text-[#cfa54b]">98%</div>
              <div className="text-xs md:text-sm text-gray-600">Would Recommend</div>
            </div>
          </div>
        </div> */}
      </div>
    </section>
  );
}