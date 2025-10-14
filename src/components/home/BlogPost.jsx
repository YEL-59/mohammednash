
import { motion, AnimatePresence } from "framer-motion";
import useFetch from "@/hooks/use-fetch";
import Title from "../reusable/Title";
import { Link } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { MoveRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
const BlogPost = () => {
  const { t } = useTranslation();
  const { data: blogPosts, loading, error } = useFetch("/get-all-blogs");
  const [start, setStart] = useState(0);
  const [direction, setDirection] = useState(0);
  const [windowWidth, setWindowWidth] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1024));

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const cardsToShow = useMemo(() => (windowWidth < 768 ? 1 : 3), [windowWidth]);

  const total = blogPosts?.data?.length || 0;
  const visiblePosts = [];
  for (let i = 0; i < Math.min(cardsToShow, total); i++) {
    const idx = (start + i) % total;
    if (blogPosts?.data?.[idx]) {
      visiblePosts.push(blogPosts.data[idx]);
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
  // Always auto-advance when there are posts (even if <= CARDS_TO_SHOW)
  useEffect(() => {
    if (total === 0) return;
    const timer = setInterval(() => {
      setDirection(0); // auto scroll always goes right
      setStart((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
  }, [total]);

  useEffect(() => {
    if (cardsToShow === 0 || total === 0) return;
    if (start >= total) {
      setStart(0);
      return;
    }

    const maxStart = total > cardsToShow ? total : cardsToShow;
    if (visiblePosts.length < cardsToShow && total >= cardsToShow) {
      setStart((prev) => prev % total);
    }
  }, [cardsToShow, total, start, visiblePosts.length]);

  // Animation variants for smooth card transitions
  const cardVariants = {
    enter: (direction) => ({
      x: direction === 0 ? 300 : -300,
      opacity: 0,
      scale: 0.97,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction) => ({
      x: direction === 0 ? -300 : 300,
      opacity: 0,
      scale: 0.97,
    }),
  };

  return (
    <div className="container mx-auto px-4 overflow-x-hidden">
      {/* Centered Title and Arrows */}
      <div className="flex flex-col items-center justify-center text-center mb-2">
        <Title title={t("home.blog")} subtitle={t("home.posts", "Posts")} />
        <p className="text-sm md:text-base text-gray-500 max-w-2xl mt-2">
          {t("home.blogPostsDescription", "Stay informed with our latest blog posts on skincare tips and trends. Discover expert advice and beauty secrets to enhance your routine.")}
        </p>
      </div>

      {/* Responsive Cards with Directional Animation */}
      <div className="relative overflow-hidden mt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 mb-8">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            {visiblePosts.map(
              (post, index) =>
                post && (
                  <motion.div
                    key={`${post.id}-${start}-${index}`}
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
                    <Link to={`/blog/details?blog-details&id=${post.id}`} className="block group">
                      <div className="w-full aspect-[4/3] bg-gray-100 overflow-hidden border border-gray-200 relative">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading={index < 3 ? "eager" : "lazy"}
                        />
                        {/* White overlay on hover */}
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-60 transition-opacity duration-300 pointer-events-none" />
                      </div>
                      <h2 className="text-prata text-[20px] md:text-[22px] font-normal text-heading tracking-[-0.5px] leading-[28px] mt-3">
                        {post.title}
                      </h2>
                      <div
                        className="my-1 text-[#020b5b] font-inter font-[300] text-[0.95rem]"
                        dangerouslySetInnerHTML={{
                          __html: post.description.slice(0, 120),
                        }}
                      />
                    </Link>
                  </motion.div>
                )
            )}
          </AnimatePresence>
        </div>
        <div className="absolute bottom-4 right-4 flex gap-3">
          <button
            type="button"
            onClick={handlePrev}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f5f5f5] transition-colors duration-200 flex items-center justify-center"
            aria-label="Previous posts"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full text-[#cfa54b] bg-white shadow-lg hover:bg-[#f5f5f5] transition-colors duration-200 flex items-center justify-center"
            aria-label="Next posts"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      {blogPosts?.data?.length > 2 && (
        <div className="flex justify-center items-center mb-8">
          <Link to="/blog" className="text-[16px] flex items-center gap-2 md:text-[20px] font-medium text-accent bg-accent-foreground px-6 py-1.5 font-kaiseiHarunoUmi cursor-pointer hover:bg-accent-foreground/80">
            {t("common.viewAll")} <span className="inline-block items-center"><MoveRight /></span>
          </Link>
        </div>
      )}
      {blogPosts?.data?.length > 2 && (
        <hr className="border-[#ebebeb] my-16" />
      )}
    </div>
  );
};

export default BlogPost;
