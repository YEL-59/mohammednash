"  ";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { ArrowLeft, ArrowRight } from "lucide-react";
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
}) => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);

  return (
    <div className={className}>
      <div className={`container mx-auto px-4`}>
        {/* Header and Arrows */}
        <div className="flex justify-between items-center">
          <Title title={title} subtitle={subtitle} />
          <div className="flex gap-4">
            <Button
              ref={prevRef}
              onClick={() => swiperRef.current?.slidePrev()}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
              aria-label="Previous Slide"
            >
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
            </Button>
            <Button
              ref={nextRef}
              onClick={() => swiperRef.current?.slideNext()}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
              aria-label="Next Slide"
            >
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
            </Button>
          </div>
        </div>

        {/* Carousel */}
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
          className="mt-8"
        >
          {items?.map((item, index) => (
            <SwiperSlide key={index}>{renderSlide(item, index)}</SwiperSlide>
          ))}
        </Swiper>

        {/* View All */}
        {viewAllLink && (
          <div className="flex justify-center items-center mt-5 mb-[26px]">
            <a
              href={viewAllLink}
              className="text-[16px] md:text-[20px] font-medium text-heading font-kaiseiHarunoUmi cursor-pointer hover:underline"
            >
              View All
            </a>
          </div>
        )}

        {/* <hr className="border-[#BEBEBE] mb-[160px]" /> */}
      </div>
    </div>
  );
};

export default SwiperCarousel;
