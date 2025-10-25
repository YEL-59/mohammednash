import useFetch from "@/hooks/use-fetch";
import HeroVideoDialog from "../magicui/hero-video-dialog";
import Title from "../reusable/Title";
import { useState, useRef } from "react";

// Import Swiper components and styles
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

const FeaturedVideo = () => {
  const { data: featuredVideo, loading, error } = useFetch("/get-featured-video");
  console.log("Featured Video Data:", featuredVideo);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const swiperRef = useRef(null);
  const { t } = useTranslation();

  const videos = featuredVideo?.data || [];

  // Handle loading state - show skeleton until data is fully loaded
  if (loading || !featuredVideo) {
    return (
      <div className="mt-[120px]">
        <div className="container">
          <Title title={t("videos.featuredTitle")} subtitle={t("videos.featuredSubtitle")} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-[40px]">
            {/* Large skeleton loader */}
            <div className="md:row-span-2 md:col-span-2">
              <div className="h-64 bg-gray-200 animate-pulse rounded-lg"></div>
            </div>
            {/* Small skeleton loaders */}
            <div className="flex flex-col gap-3.5 md:col-span-1">
              <div className="h-32 bg-gray-200 animate-pulse rounded-lg"></div>
              <div className="h-32 bg-gray-200 animate-pulse rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="mt-[120px]">
        <div className="container">
          <Title title={t("videos.featuredTitle")} subtitle={t("videos.featuredSubtitle")} />
          <div className="text-center py-8">
            <p className="text-red-500">{t("videos.failedToLoadVideos")}</p>
          </div>
        </div>
      </div>
    );
  }

  // Group videos into slides of 3 (preserving the original layout design)
  const videoGroups = [];
  for (let i = 0; i < videos.length; i += 3) {
    videoGroups.push(videos.slice(i, i + 3));
  }

  // Function to render a single video
  const renderVideo = (video, index, size = "large") => {
    if (!video) return null;

    const sizeClass =
      size === "large"
        ? "w-full h-[424px] sm:h-[484px] md:h-[544px] lg:h-[624px] xl:h-[664px]"
        : "w-full h-[200px] sm:h-[230px] md:h-[260px] lg:h-[300px] xl:h-[320px]";

    return (
      <div key={index} className="relative">
        <HeroVideoDialog
          className={`${sizeClass} block dark:hidden`}
          animationStyle="from-center"
          videoSrc={video.youtube_link}
          thumbnailSrc={video.thumbnail}
          thumbnailAlt={video.title}
        />
        <HeroVideoDialog
          className={`${sizeClass} hidden dark:block`}
          animationStyle="from-center"
          videoSrc={video.youtube_link}
          thumbnailSrc={video.thumbnail}
          thumbnailAlt={video.title}
        />
      </div>
    );
  };

  return (
    <div className="mt-[120px]">
      <div className="">
        <div className="container">
          <div className="flex items-center justify-between w-full">
            <Title title={t("videos.featuredTitle")} subtitle={t("videos.featuredSubtitle")} />
            <div className="flex gap-4">
              <Button
                onClick={() => swiperRef.current?.slidePrev()}
                variant="outline"
                size="icon"
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label={t("videos.previousVideo")}
              >
                <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
              </Button>
              <Button
                onClick={() => swiperRef.current?.slideNext()}
                variant="outline"
                size="icon"
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-sm border border-white/20 shadow-lg hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105"
                aria-label={t("videos.nextVideo")}
              >
                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-[#cfa54b]" />
              </Button>
            </div>
          </div>

          {/* Featured videos section with Swiper */}
          <Swiper
            modules={[Navigation]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            slidesPerView={1}
            className="mt-[40px]"
          >
            {videoGroups.map((group, slideIndex) => (
              <SwiperSlide key={slideIndex}>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* First video - spans full height on its half width */}
                  <div className="md:row-span-2">
                    <div className="h-full">{renderVideo(group[0], slideIndex * 3, "large")}</div>
                  </div>
                  {/* Second and third videos - stacked within the other half */}
                  <div className="flex flex-col gap-6 md:col-span-1">
                    <div className="h-full">{renderVideo(group[1], slideIndex * 3 + 1, "small")}</div>
                    <div className="h-full">{renderVideo(group[2], slideIndex * 3 + 2, "small")}</div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Additional videos section with Swiper */}
          {showAllVideos && videos.length > 3 && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">{t("videos.moreVideos")}</h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => swiperRef.current?.slidePrev()}
                    className="bg-white hover:bg-gray-100 border cursor-pointer p-3 rounded-full transition"
                  >
                    <ArrowLeft className="text-heading" size={16} />
                  </button>
                  <button
                    onClick={() => swiperRef.current?.slideNext()}
                    className="bg-white hover:bg-gray-100 border cursor-pointer p-3 rounded-full transition"
                  >
                    <ArrowRight className="text-heading" size={16} />
                  </button>
                </div>
              </div>

              <Swiper
                modules={[Navigation]}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                spaceBetween={20}
                slidesPerView={3}
                breakpoints={{
                  0: { slidesPerView: 1 },
                  640: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 },
                }}
                className="w-full"
              >
                {videos.slice(3).map((video, index) => (
                  <SwiperSlide key={index + 3}>
                    <div className="relative h-full">
                      {renderVideo(video, index + 3, "small")}
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
        </div>

        {/* Remove View All button since all videos are now visible in Swiper */}
      </div>
    </div>
  );
};

export default FeaturedVideo;