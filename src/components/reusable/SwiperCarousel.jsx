

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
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
          <Swiper
            modules={[Navigation]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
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
            {items?.map((item, index) => (
              <SwiperSlide key={index}>{renderSlide(item, index)}</SwiperSlide>
            ))}
          </Swiper>

          <div className="absolute -bottom-12 right-3 sm:bottom-4 sm:right-4 flex gap-2 sm:gap-3 z-10 pointer-events-auto">
            <Button
              ref={prevRef}
              onClick={() => swiperRef.current?.slidePrev()}
              className="w-9 h-9 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
            <Button
              ref={nextRef}
              onClick={() => swiperRef.current?.slideNext()}
              className="w-9 h-9 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f7f7f7] transition-colors duration-200 flex items-center justify-center"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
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
