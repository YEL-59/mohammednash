
import SectionBanner from "@/components/reusable/SectionBanner";
import Title from "@/components/reusable/Title";

import NewsLetter from "@/components/home/NewsLetter";
import useFetch from "@/hooks/use-fetch";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const CARDS_TO_SHOW = 2;

const OffersPage = () => {
  const { data: offers, loading, error } = useFetch("/get-all-offers");
  const [start, setStart] = useState(0);
  const [direction, setDirection] = useState(0);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const total = offers?.data?.length || 0;
  const visibleOffers = [];
  for (let i = 0; i < CARDS_TO_SHOW; i++) {
    const idx = (start + i) % total;
    if (offers?.data?.[idx]) {
      visibleOffers.push(offers.data[idx]);
    }
  }

  // Arrow controls with direction tracking
  const handlePrev = () => {
    setDirection(1); // left direction
    setStart((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setDirection(0); // right direction
    setStart((prev) => (prev + 1) % total);
  };

  // Auto scroll every 5 seconds with direction
  useEffect(() => {
    if (total === 0) return;
    const timer = setInterval(() => {
      setDirection(0); // auto scroll always goes right
      setStart((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
  }, [total]);

  const handleOfferNavigate = (offer) => {
    if (!offer?.id) return;
    navigate(`/offers/${offer.id}`, { state: { offer } });
  };

  // Animation variants for smooth card transitions
  const cardVariants = {
    enter: (direction) => ({
      x: direction === 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction) => ({
      x: direction === 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9,
    }),
  };

  if (loading) {
    return (
      <>
        <SectionBanner title={t("offers.title")} />
        <div className="md:mt-[120px] mt-[60px] mb-20">
          <div className="container mx-auto px-4">
            {/* Title and Arrows Skeleton */}
            <div className="hidden lg:flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="h-8 w-48 bg-gray-300 rounded animate-pulse"></div>
              </div>
              <div className="flex gap-2">
                <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>
                <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>
              </div>
            </div>

            {/* Desktop Cards Skeleton */}
            <div className="hidden lg:block relative overflow-hidden">
              <div className="grid grid-cols-3 gap-6 pt-2 mb-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="relative group overflow-hidden rounded-xl bg-gray-200 shadow-sm border border-gray-100 h-80">
                      <div className="w-full aspect-square bg-gray-300 rounded-t-xl"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Grid Skeleton */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-6 mt-[40px]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-300 h-[400px] w-full rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <NewsLetter />
      </>
    );
  }

  if (error) {
    return (
      <>
        <SectionBanner title={t("offers.title")} />
        <div className="md:mt-[120px] mt-[60px] mb-20">
          <div className="container mx-auto px-4">
            <Title title={t("home.mostAvailedOffers")} subtitle={t("offers.title")} />
            <div className="text-center py-10">
              <p className="text-gray-500">{t("offers.noOffers")}</p>
            </div>
          </div>
        </div>
        <NewsLetter />
      </>
    );
  }

  return (
    <>
      <SectionBanner title={t("offers.title")} />
      <div className="md:mt-[120px] mt-[60px] mb-20">
        <div className="container mx-auto px-4 !p-0 overflow-x-hidden">
          {/* Desktop View - Animated Carousel */}
          <div className="hidden lg:block">
            {/* Title and Arrows */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Title title={t("home.mostAvailed")} subtitle={t("home.offersTitle")} />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handlePrev}
                  variant="outline"
                  size="icon"
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                  aria-label={t("common.prev")}
                >
                  <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
                </Button>
                <Button
                  onClick={handleNext}
                  variant="outline"
                  size="icon"
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                  aria-label={t("common.next")}
                >
                  <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
                </Button>
              </div>
            </div>

            {/* Desktop Cards with Directional Animation - 3 columns */}
            <div className="relative overflow-hidden">
              <div className="grid grid-cols-2 gap-6 pt-2 mb-8">
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  {visibleOffers.map(
                    (offer, index) =>
                      offer && (
                        <motion.div
                          key={`${offer.id}-${start}-${index}`}
                          custom={direction}
                          variants={cardVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.3 },
                            scale: { duration: 0.3 }
                          }}
                          layout
                        >
                          <motion.div
                            role="button"
                            tabIndex={0}
                            onClick={() => handleOfferNavigate(offer)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                handleOfferNavigate(offer);
                              }
                            }}
                            className="relative group overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#cfa54b]"
                            whileHover={{ y: -5, transition: { duration: 0.3 } }}
                          >
                            {/* Offer ribbon banner */}
                            <div className="absolute top-4 left-4 z-10">
                              <div className="relative">
                                {/* Main ribbon shape */}
                                <div
                                  className="relative px-6 py-2 text-white text-sm font-bold shadow-lg transform transition-transform duration-300 group-hover:scale-110"
                                  style={{
                                    backgroundColor: '#CFA54B',
                                    clipPath: 'polygon(0% 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 0% 100%, 15px 50%)'
                                  }}
                                >
                                  <span className="relative z-10 drop-shadow-sm">{offer.offer_name || t("offers.exclusiveOffer")}</span>

                                  {/* Decorative dots */}
                                  <div className="absolute left-2 top-1/2 transform -translate-y-1/2 w-1 h-1 bg-white opacity-60 rounded-full"></div>
                                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 w-1 h-1 bg-white opacity-60 rounded-full"></div>
                                </div>

                                {/* Ribbon fold effect */}
                                <div
                                  className="absolute -bottom-2 left-0 w-4 h-4 transform rotate-45"
                                  style={{
                                    backgroundColor: '#E4C47F',
                                    clipPath: 'polygon(0% 0%, 100% 0%, 0% 100%)'
                                  }}
                                ></div>

                                {/* Shine effect */}
                                <div
                                  className="absolute top-0 left-0 w-full h-full opacity-20 transform transition-transform duration-300 group-hover:translate-x-full"
                                  style={{
                                    background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.8) 50%, transparent 70%)',
                                    clipPath: 'polygon(0% 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 0% 100%, 15px 50%)'
                                  }}
                                ></div>
                              </div>
                            </div>

                            <div className="w-full aspect-square bg-gray-100 overflow-hidden">
                              <motion.div
                                className="mx-auto h-full w-full relative flex items-center justify-center overflow-hidden"
                                whileHover={{ scale: 1.05 }}
                                transition={{ duration: 0.3 }}
                              >
                                <img
                                  src={offer.image}
                                  alt={`Offer ${offer.offer_name}`}
                                  className="h-full w-full object-cover"
                                  width={1000}
                                  height={1000}
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    const fallback = e.target.parentElement.querySelector('.image-fallback');
                                    if (fallback) fallback.style.display = 'flex';
                                  }}
                                />
                                {/* Fallback image */}
                                <div
                                  className="image-fallback w-full h-full bg-gray-200 items-center justify-center hidden"
                                  style={{ display: 'none' }}
                                >
                                  <span className="text-gray-500">{t("products.noImageAvailable")}</span>
                                </div>
                              </motion.div>
                            </div>
                          </motion.div>
                        </motion.div>
                      )
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Mobile View - Original Grid Layout */}
          <div className="lg:hidden">
            <Title title={t("home.mostAvailed")} subtitle={t("home.offersTitle")} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-[40px]">
              {offers?.data?.map((offer, index) => (
                <div
                  key={index}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOfferNavigate(offer)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleOfferNavigate(offer);
                    }
                  }}
                  className="relative group bg-gray-100 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#cfa54b]"
                >
                  {/* Offer ribbon banner */}
                  <div className="absolute top-4 left-4 z-10">
                    <div className="relative">
                      {/* Main ribbon shape */}
                      <div
                        className="relative px-6 py-2 text-white text-sm font-bold shadow-lg transform transition-transform duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: '#CFA54B',
                          clipPath: 'polygon(0% 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 0% 100%, 15px 50%)'
                        }}
                      >
                        <span className="relative z-10 drop-shadow-sm">{offer.offer_name || t("offers.exclusiveOffer")}</span>

                        {/* Decorative dots */}
                        <div className="absolute left-2 top-1/2 transform -translate-y-1/2 w-1 h-1 bg-white opacity-60 rounded-full"></div>
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 w-1 h-1 bg-white opacity-60 rounded-full"></div>
                      </div>

                      {/* Ribbon fold effect */}
                      <div
                        className="absolute -bottom-2 left-0 w-4 h-4 transform rotate-45"
                        style={{
                          backgroundColor: '#E4C47F',
                          clipPath: 'polygon(0% 0%, 100% 0%, 0% 100%)'
                        }}
                      ></div>

                      {/* Shine effect */}
                      <div
                        className="absolute top-0 left-0 w-full h-full opacity-20 transform transition-transform duration-300 group-hover:translate-x-full"
                        style={{
                          background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.8) 50%, transparent 70%)',
                          clipPath: 'polygon(0% 0%, calc(100% - 15px) 0%, 100% 50%, calc(100% - 15px) 100%, 0% 100%, 15px 50%)'
                        }}
                      ></div>
                    </div>
                  </div>

                  <img
                    src={offer.image}
                    alt={`Offer ${offer.offer_name}`}
                    className="w-full h-[400px] object-cover transition-transform duration-300 group-hover:scale-105"
                    width={600}
                    height={400}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.nextSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />

                  {/* Fallback image */}
                  <div
                    className="w-full h-[400px] bg-gray-200 items-center justify-center hidden"
                    style={{ display: 'none' }}
                  >
                    <span className="text-gray-500">{t("products.noImageAvailable")}</span>
                  </div>
                </div>
              ))}
            </div>

            {(!offers?.data || offers.data.length === 0) && (
              <div className="text-center py-10">
                <p className="text-gray-500">{t("offers.noOffers")}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <hr className="border-[#ecebeb] mb-10" />
      <NewsLetter />
    </>
  );
};

export default OffersPage;