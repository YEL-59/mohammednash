

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { ChevronLeft, ChevronRight, MoveRight } from "lucide-react";
import { useRef } from "react";
import Title from "./Title";
import { Button } from "../ui/button";

const SwiperCarousel = ({
  title,
  subtitle,
  items,
  renderSlide,
  slidesPerView = 2,
  viewAllLink,
  className,
  showHeader = true,
}) => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);

  return (
    <div className={className}>
      <div className={`container mx-auto px-4`}>
        {/* Header */}
        {showHeader && (
          <div className="flex justify-between items-center">
            <Title title={title} subtitle={subtitle} />
          </div>
        )}

        {/* Carousel */}
        <div className="relative mt-8">
          {items && items.length > 0 ? (
            <Swiper
              modules={[Navigation, Autoplay]}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              navigation={{
                prevEl: prevRef.current,
                nextEl: nextRef.current,
              }}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              onInit={(swiper) => {
                setTimeout(() => {
                  if (prevRef.current && nextRef.current && swiper && swiper.navigation) {
                    swiper.params.navigation.prevEl = prevRef.current;
                    swiper.params.navigation.nextEl = nextRef.current;
                    swiper.navigation.init();
                    swiper.navigation.update();
                  }
                }, 100);
              }}
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{
                768: { slidesPerView },
              }}
              className="pb-16 sm:pb-20"
            >
              {items.map((item, index) => (
                <SwiperSlide key={`slide-${index}-${item?.id || index}`}>
                  {renderSlide(item, index)}
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="pb-16 sm:pb-20 flex items-center justify-center min-h-[300px]">
              <div className="text-center text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 border-2 border-gray-300 border-dashed rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
                <p className="text-sm">No items to display</p>
              </div>
            </div>
          )}

          <div className="absolute -bottom-12 right-3 sm:bottom-4 sm:right-4 ltr:right-3 ltr:sm:right-4 rtl:right-3 rtl:sm:right-4 flex gap-2 sm:gap-3 z-10 pointer-events-auto">
            <Button
              ref={prevRef}
              onClick={() => swiperRef.current?.slidePrev()}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f5f5f5] transition-colors duration-200 flex items-center justify-center"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              ref={nextRef}
              onClick={() => swiperRef.current?.slideNext()}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f5f5f5] transition-colors duration-200 flex items-center justify-center"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* View All */}
        {viewAllLink && (
          <div className="flex justify-center items-center mb-[26px] mt-20">
            <a
              href={viewAllLink}
              className="text-[16px] flex items-center gap-2 md:text-[20px] font-medium text-accent bg-accent-foreground px-6 py-1.5 font-kaiseiHarunoUmi cursor-pointer hover:bg-accent-foreground/80"
            >
              View All <span className="inline-block items-center"><MoveRight /></span>
            </a>
          </div>
        )}

        {/* <hr className="border-[#BEBEBE] mb-[160px]" /> */}
      </div>
    </div>
  );
};

export default SwiperCarousel;
