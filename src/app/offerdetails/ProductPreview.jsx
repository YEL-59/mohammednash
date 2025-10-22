import { useState, useCallback, memo, useMemo } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const ProductPreview = memo(({ gallery = [], mainImage = null }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);

  // Combine main image with gallery images
  const allImages = useMemo(() => {
    const images = [];

    // Add main image first if available
    if (mainImage) {
      images.push({
        image: mainImage,
        name: "Main Offer Image"
      });
    }

    // Add gallery images
    if (gallery && gallery.length > 0) {
      images.push(...gallery);
    }

    // If no images at all, use placeholder
    if (images.length === 0) {
      return [{ image: "/images/placeholder.jpg", name: "Placeholder" }];
    }

    return images;
  }, [mainImage, gallery]);

  const currentImage = allImages[selectedIndex];

  const handleThumbnailClick = useCallback((index) => {
    setSelectedIndex(index);
    setZoom(1);
    setIsZoomed(false);
    setPosition({ x: 50, y: 50 });
    setIsImageLoading(true);
  }, []);

  const handleZoom = useCallback(
    (direction) => {
      if (direction === "in") {
        setZoom((prev) => Math.min(prev + 0.5, 3));
        setIsZoomed(true);
      } else if (direction === "out") {
        setZoom((prev) => Math.max(prev - 0.5, 1));
        if (zoom - 0.5 <= 1) {
          setIsZoomed(false);
          setPosition({ x: 50, y: 50 });
        }
      } else {
        setZoom(1);
        setIsZoomed(false);
        setPosition({ x: 50, y: 50 });
      }
    },
    [zoom]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!isZoomed) return;

      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - left) / width) * 100;
      const y = ((e.clientY - top) / height) * 100;

      setPosition({ x, y });
    },
    [isZoomed]
  );

  const imageUrls = allImages.map((item) => item.image);

  return (
    <div className="w-full space-y-6">
      {/* Main Image Container */}
      <div
        className="relative w-full h-[400px] md:h-[500px] lg:h-[600px] bg-gray-100 rounded-2xl overflow-hidden cursor-zoom-in flex items-center justify-center group"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          if (isZoomed) setPosition({ x: 50, y: 50 });
        }}
      >
        {/* Zoom Controls overlay - icons only, visible on hover */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
          <div className="flex items-center gap-3 opacity-0 scale-90 transform transition-all duration-200 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto">
            <button
              onClick={() => handleZoom("out")}
              disabled={zoom <= 1}
              className="p-2 rounded-full border border-transparent hover:border-gray-200 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-5 h-5 text-white drop-shadow-lg" />
            </button>
            <button
              onClick={() => handleZoom("reset")}
              disabled={zoom === 1}
              className="p-2 rounded-full border border-transparent hover:border-gray-200 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Reset Zoom"
            >
              <RotateCcw className="w-5 h-5 text-white drop-shadow-lg" />
            </button>
            <button
              onClick={() => handleZoom("in")}
              disabled={zoom >= 3}
              className="p-2 rounded-full border border-transparent hover:border-gray-200 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-5 h-5 text-white drop-shadow-lg" />
            </button>
          </div>
        </div>

        {currentImage && (
          <img
            src={currentImage.image}
            alt={currentImage.name || "Offer preview"}
            className="object-contain transition-transform duration-200 mx-auto my-auto w-full h-full"
            style={{
              transform: `scale(${zoom}) translate(${position.x - 50}%, ${position.y - 50}%)`,
              transformOrigin: `${position.x}% ${position.y}%`,
            }}
            loading="lazy"
            onLoad={() => setIsImageLoading(false)}
            onError={() => setIsImageLoading(false)}
          />
        )}

        {/* Loading State */}
        {isImageLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-pulse bg-gray-200 rounded-full w-12 h-12"></div>
          </div>
        )}
      </div>

      {/* Thumbnail Gallery */}
      {imageUrls.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-4 scrollbar-hide">
          {allImages.map((item, index) => (
            <button
              key={index}
              onClick={() => handleThumbnailClick(index)}
              className={`flex-shrink-0 relative w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden border-2 transition-all duration-200 ${selectedIndex === index
                  ? "border-gray-600"
                  : "border-gray-300 hover:border-gray-400"
                }`}
            >
              <img
                src={item.image}
                alt={item.name || `Thumbnail ${index + 1}`}
                className="object-cover w-full h-full"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

ProductPreview.displayName = "ProductPreview";

export default ProductPreview;