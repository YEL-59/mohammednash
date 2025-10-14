

import Title from "../reusable/Title";
import { useRef, useEffect, useState, useCallback } from "react";
import HeroVideoDialog from "../magicui/hero-video-dialog";
import useFetch from "@/hooks/use-fetch";
import { Link } from "react-router-dom";
import { MoveRight } from "lucide-react";
import { useTranslation } from "react-i18next";

const PopularVideo = () => {
  const { t } = useTranslation();
  const { data: videos, loading, error } = useFetch("/get-popular-video");
  const marqueeRef = useRef(null);
  const containerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [marqueeWidth, setMarqueeWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const animationFrameRef = useRef(0);
  const lastTimestampRef = useRef(0);
  const translateXRef = useRef(0);

  // Duplicate videos for seamless marquee effect
  const videoList = videos?.data || [];
  const marqueeVideos = [...videoList, ...videoList, ...videoList]; // Triple for smoother loop

  // Calculate dimensions
  useEffect(() => {
    const updateDimensions = () => {
      if (marqueeRef.current && containerRef.current) {
        const marqueeWidth = marqueeRef.current.scrollWidth / 3; // Since we tripled the content
        const containerWidth = containerRef.current.offsetWidth;
        setMarqueeWidth(marqueeWidth);
        setContainerWidth(containerWidth);
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    // Check if images are loaded and update dimensions
    const images = marqueeRef.current?.querySelectorAll('img');
    if (images) {
      images.forEach(img => {
        img.addEventListener('load', updateDimensions);
        img.addEventListener('error', updateDimensions);
      });
    }

    return () => {
      window.removeEventListener('resize', updateDimensions);
      if (images) {
        images.forEach(img => {
          img.removeEventListener('load', updateDimensions);
          img.removeEventListener('error', updateDimensions);
        });
      }
    };
  }, [marqueeVideos.length]);

  // Industrial-grade animation with performance optimization
  const animate = useCallback((timestamp) => {
    if (!marqueeRef.current || isPaused) {
      animationFrameRef.current = requestAnimationFrame(animate);
      return;
    }

    if (lastTimestampRef.current === 0) {
      lastTimestampRef.current = timestamp;
    }

    const deltaTime = timestamp - lastTimestampRef.current;
    lastTimestampRef.current = timestamp;

    // Calculate movement based on time for consistent speed across devices
    const pixelsPerSecond = 60; // Adjust this value to control speed
    const movement = (pixelsPerSecond * deltaTime) / 1000;

    translateXRef.current -= movement;

    // Reset position when first copy moves completely out of view
    if (Math.abs(translateXRef.current) >= marqueeWidth) {
      translateXRef.current += marqueeWidth;
    }

    // Use transform3d for GPU acceleration
    marqueeRef.current.style.transform = `translate3d(${translateXRef.current}px, 0, 0)`;

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [isPaused, marqueeWidth]);

  // Start/stop animation
  useEffect(() => {
    if (videoList.length === 0) return;

    // Reset animation state
    translateXRef.current = 0;
    lastTimestampRef.current = 0;

    // Start animation
    animationFrameRef.current = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate, videoList.length, marqueeWidth]);

  // Pause animation when window loses focus
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPaused(document.hidden);
    };

    const handleBlur = () => setIsPaused(true);
    const handleFocus = () => setIsPaused(false);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Loading state
  if (loading) {
    return (
      <>
        <div className="container flex flex-col items-center justify-center text-center">
          <Title title={t("home.popularVideos")} subtitle={t("home.videosSubtitle", "Videos")} />
          <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
            {t("home.videosDescription", "Watch our popular videos for the best skincare tips and tutorials. Discover expert advice and beauty secrets to perfect your routine.")}
          </p>
        </div>
        <div className="w-full bg-transparent px-0">
          <div
            className="relative w-full overflow-hidden mt-8 group"
            style={{ height: "380px" }}
          >
            {/* Gradient Overlays for Professional Look */}
            <div className="absolute left-0 top-0 w-20 h-full bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 w-20 h-full bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
            <div className="flex items-center absolute left-0 top-0" style={{ height: '360px' }}>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-[480px] h-[360px] flex-shrink-0 bg-white/90 shadow-lg border border-white/50 flex items-center justify-center relative animate-pulse"
                  style={{ borderRadius: '0' }}
                />
              ))}
            </div>
          </div>
          {/* View All link below the marquee */}
          <div className="flex justify-center w-full px-4 mt-4">
            <div className="h-6 w-20 bg-gray-200 animate-pulse rounded" />
          </div>
        </div>
      </>
    );
  }

  // Error state
  if (error || videoList.length === 0) {
    return (
      <div className="w-full bg-transparent px-0">
        <div className="flex flex-col items-center justify-center text-center w-full px-4">
          <Title title={t("home.popularVideos")} subtitle={t("home.videosSubtitle", "Videos")} />
          <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
            {t("home.videosDescription", "Watch our popular videos for the best skincare tips and tutorials. Discover expert advice and beauty secrets to perfect your routine.")}
          </p>
        </div>
        <div className="text-center py-16 text-gray-500">
          {t("home.noVideos", "No videos available at the moment.")}
        </div>
        <hr className="border-[#BEBEBE] mb-[160px]" />
        {/* View All button below the error state */}
        <div className="flex justify-center w-full px-4 mt-4 mb-8">
          <Link
            to="/videos"
            className="inline-block px-6 py-2 bg-black text-white text-sm font-semibold rounded transition hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-opacity-50"
          >
            {t("common.viewAll")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container flex flex-col items-center justify-center text-center">
        <Title title={t("home.popularVideos")} subtitle={t("home.videosSubtitle", "Videos")} />
        <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-6">
          {t("home.videosDescription", "Watch our popular videos for the best skincare tips and tutorials. Discover expert advice and beauty secrets to perfect your routine.")}
        </p>
      </div>
      <div className="w-full bg-transparent px-0">
        {/* Marquee Container */}
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden mt-8 group"
          style={{ height: "380px" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          {/* Gradient Overlays for Professional Look */}
          <div className="absolute left-0 top-0 w-20 h-full bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 w-20 h-full bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          {/* Pause Indicator */}
          <div className={`absolute top-4 right-4 z-20 transition-opacity duration-300 ${isPaused ? 'opacity-100' : 'opacity-0'}`}>
            <div className="bg-black/70 text-white px-3 py-1 text-sm font-medium backdrop-blur-sm">
              Paused
            </div>
          </div>

          {/* Marquee Content - No gaps, no radius, same size */}
          <div
            ref={marqueeRef}
            className="flex items-center absolute left-0 top-0"
            style={{
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              transform: 'translate3d(0, 0, 0)',
              height: '360px',
              gap: '0'
            }}
          >
            {marqueeVideos.map((video, idx) => (
              <div
                key={`${video.id}-${idx}`}
                className="w-[480px] h-[360px] flex-shrink-0 bg-white/90 shadow-lg border border-white/50 flex items-center justify-center relative"
                style={{ borderRadius: '0' }}
              >
                <HeroVideoDialog
                  className="block dark:hidden w-full h-full"
                  animationStyle="from-center"
                  videoSrc={video.youtube_link}
                  thumbnailSrc={video.thumbnail}
                  thumbnailAlt={video.title || "Popular Video"}
                />
              </div>
            ))}
          </div>
        </div>
        {/* View All button below the marquee */}
        <div className="flex justify-center w-full px-4 mt-8 mb-8">
          <Link
            to="/videos"
            className="text-[16px] flex items-center gap-2 md:text-[20px] font-medium text-accent bg-accent-foreground px-6 py-1.5 font-kaiseiHarunoUmi cursor-pointer hover:bg-accent-foreground/80"
          >
            {t("common.viewAll")} <span className="inline-block items-center"><MoveRight /></span>
          </Link>
        </div>
      </div>
    </>
  );
};

export default PopularVideo;