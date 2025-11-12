import { motion, AnimatePresence } from "framer-motion";
import Title from "../reusable/Title";
import useFetch from "@/hooks/use-fetch";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SwiperCarousel from "../reusable/SwiperCarousel";
import { MoveRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Loader from "../reusable/Loader";

const CARDS_TO_SHOW = 3;

const AvailableOffers = () => {
  const { data: offers, loading, error } = useFetch("/get-all-offers");
  console.log("Offers", offers);
  const [start, setStart] = useState(0);
  const [direction, setDirection] = useState(0);
  const { t } = useTranslation();

  // Looping carousel logic for 3 cards
  const total = offers?.data?.length || 0;
  const visibleOffers = [];
  if (total > 0) {
    // Only show up to CARDS_TO_SHOW but don't duplicate when total < CARDS_TO_SHOW
    const visibleCount = Math.min(CARDS_TO_SHOW, total);
    for (let i = 0; i < visibleCount; i++) {
      const idx = (start + i) % total;
      if (offers?.data?.[idx]) {
        visibleOffers.push(offers.data[idx]);
      }
    }
  }

  // For desktop we keep a 3-column grid so individual cards keep the same size.
  // We'll center a single card into the middle column with a placement class.
  const gridColsClass = "grid-cols-3";

  // Arrow controls with direction tracking
  const handlePrev = () => {
    if (total <= 1) return;
    setDirection(1); // left direction
    setStart((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setDirection(0); // right direction
    setStart((prev) => (prev + 1) % total);
  };

  // Auto scroll every 5 seconds with direction
  // Always auto-advance when there are offers (even if <= CARDS_TO_SHOW)
  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setDirection(0); // auto scroll always goes right
      setStart((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
    // depend only on total so the interval doesn't get recreated on every tick
  }, [total]);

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

  return (
    <div className="container md:mx-auto !p-0 overflow-x-hidden ">
      {/* Centered Title and Text */}
      <div className="hidden lg:flex flex-col items-center justify-center mb-8 text-center">
        <Title title={t("home.mostAvailed")} subtitle={t("home.offersTitle")} />
        <p className="text-sm md:text-lg text-muted-foreground max-w-2xl my-2.5">
          {t("home.offersDescription")}
        </p>
      </div>

      {/* Desktop Cards with Directional Animation - 3 columns */}
      <div className="hidden lg:block relative overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader />
          </div>
        ) : total === 0 ? (
          <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
            {t("common.productNotFound") || "Product not found"}
          </div>
        ) : (
          <>
            <div className={`grid ${gridColsClass} gap-6 pt-2 mt-10 mb-28`}>
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                {visibleOffers.map((offer, index) => {
                  if (!offer) return null;
                  const placementClass = total === 1 ? 'col-start-2' : '';
                  return (
                    <motion.div
                      key={`${offer.id}-${start}-${index}`}
                      className={placementClass}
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
                      <Link
                        to={`/offers/${offer.id}`}
                        state={{ offer }}
                        className="block h-full"
                      >
                        <motion.div
                          className="relative group overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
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
                                <span className="relative z-10 drop-shadow-sm">{offer.offer_name || 'Special Offer'}</span>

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
                                loading="lazy"
                              />
                            </motion.div>
                          </div>
                        </motion.div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {total > 1 && (
              <div className="absolute bottom-6 right-6 flex gap-3 z-10">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={total <= 1}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
                  aria-label="Previous offers"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={total <= 1}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
                  aria-label="Next offers"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* View All button bottom center for desktop */}
            <div className="flex justify-center mt-2 mb-4">
              <Link
                to="/offers"
                className="text-[16px] flex items-center gap-2 md:text-[20px] font-medium text-accent bg-accent-foreground px-6 py-1.5 font-kaiseiHarunoUmi cursor-pointer hover:bg-accent-foreground/80"
              >
                {t("common.viewAll")}<span className="inline-block items-center"><MoveRight /></span>
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Mobile Swiper Carousel */}
      <div className="lg:hidden">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <Loader />
          </div>
        ) : total === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground">
            {t("common.productNotFound") || "Product not found"}
          </div>
        ) : (
          <SwiperCarousel
            key={`available-offers-${offers.data.length}-${t("home.mostAvailed")}`}
            title={t("home.mostAvailed")} subtitle={t("home.offersTitle")}
            items={offers.data}
            slidesPerView={2}
            viewAllLink="/offers"
            renderSlide={(offer) => (
              <Link
                to={`/offers/${offer.id}`}
                state={{ offer }}
                className="relative group overflow-hidden block"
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
                      <span className="relative z-10 drop-shadow-sm">{offer.offer_name || 'Special Offer'}</span>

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

                <div className="w-full aspect-square bg-gray-100">
                  <div className="mx-auto h-full w-full relative flex items-center justify-center overflow-hidden">
                    <img
                      src={offer.image}
                      alt={`Offer ${offer.offer_name}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                </div>
              </Link>
            )}
          />
        )}
      </div>
      <hr className="border-[#f1efef] mb-10" />
    </div>
  );
};

export default AvailableOffers;