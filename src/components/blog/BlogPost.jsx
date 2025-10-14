
import "swiper/css";
import "swiper/css/navigation";

import useFetch from "@/hooks/use-fetch";
import Title from "../reusable/Title";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const BlogPost = () => {
  const { data: blogPosts } = useFetch("/get-all-blogs");
  const [currentPage, setCurrentPage] = useState(1);
  const { t } = useTranslation();
  const postsPerPage = 6;

  // Calculate pagination values
  const totalPosts = blogPosts?.data?.length || 0;
  const totalPages = Math.ceil(totalPosts / postsPerPage);
  const startIndex = (currentPage - 1) * postsPerPage;
  const displayedPosts = blogPosts?.data?.slice(startIndex, startIndex + postsPerPage);

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages are less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show pages with ellipsis
      if (currentPage <= 3) {
        // Show first 4 pages and last page
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Show first page and last 4 pages
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Show pages around current page
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <div className="flex justify-between items-center">
          <Title title={t("blog.mostReadTitle")} subtitle={t("blog.mostReadSubtitle")} />
        </div>

        {/* Blog Posts Grid - 3 columns */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {displayedPosts?.map((post, index) => (
            <Link
              to={`/blog/details?blog-details&id=${post.id}`}
              className="block group transition-all duration-300 hover:shadow-lg overflow-hidden bg-white border border-gray-100"
              key={post.id || index}
            >
              <div className="relative overflow-hidden">
                <img
                  className="w-full h-[250px] sm:h-[300px] md:h-[280px] lg:h-[300px] object-cover transition-transform duration-500 group-hover:scale-105"
                  src={post.image}
                  alt={post.title}
                  loading={index < 3 ? "eager" : "lazy"}
                />
              </div>
              <div className="p-4 sm:p-6">
                <h2 className="text-prata text-xl sm:text-2xl font-normal text-heading tracking-[-0.5px] leading-tight md:leading-[1.3] mt-2 mb-3 line-clamp-2">
                  {post.title}
                </h2>
                <div
                  className="text-[#020b5b] font-inter font-[300] text-sm sm:text-base leading-relaxed line-clamp-3"
                  dangerouslySetInnerHTML={{
                    __html: post.description.slice(0, 200) + (post.description.length > 200 ? "..." : ""),
                  }}
                />
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-12 mb-8">
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-2 sm:px-4 sm:py-2 border transition-all duration-300 ${currentPage === 1
                  ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  }`}
              >
                {t("common.prev")}
              </button>

              {/* Page Numbers */}
              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' && handlePageChange(page)}
                  className={`min-w-[40px] h-10 px-3 py-2 border transition-all duration-300 ${page === currentPage
                    ? 'bg-[#cfa54b] border-[#cfa54b] text-white font-medium'
                    : page === '...'
                      ? 'bg-transparent border-transparent text-gray-500 cursor-default'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                    }`}
                  disabled={page === '...'}
                >
                  {page}
                </button>
              ))}

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-2 sm:px-4 sm:py-2 border transition-all duration-300 ${currentPage === totalPages
                  ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  }`}
              >
                {t("common.next")}
              </button>
            </div>
          </div>
        )}

        {/* Posts Count Info */}
        {totalPosts > 0 && (
          <div className="text-center text-gray-600 text-sm my-6">
            {t("blog.showingPosts", {
              start: startIndex + 1,
              end: Math.min(startIndex + postsPerPage, totalPosts),
              total: totalPosts
            })}
          </div>
        )}

        {/* Horizontal line only when there are posts */}
        {totalPosts > 0 && (
          <hr className="border-[#e9e8e8] mb-16 md:mb-32 lg:mb-[160px]" />
        )}
      </div>
    </>
  );
};

export default BlogPost;