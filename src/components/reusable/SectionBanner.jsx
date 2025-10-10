"  ";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const SectionBanner = ({ title }) => {
    const [sliderData, setSliderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const cacheKey = `sliderData_${title || 'home'}`;
        const cacheExpiryKey = `${cacheKey}_expiry`;
        const cacheDuration = 30 * 60 * 1000; // 30 minutes in milliseconds

        const getCachedData = () => {
            try {
                const cachedData = localStorage.getItem(cacheKey);
                const cachedExpiry = localStorage.getItem(cacheExpiryKey);
                if (cachedData && cachedExpiry && Date.now() < parseInt(cachedExpiry)) {
                    return JSON.parse(cachedData);
                }
            } catch (err) {
                console.error('Error reading from localStorage:', err);
            }
            return null;
        };

        const setCachedData = (data) => {
            try {
                localStorage.setItem(cacheKey, JSON.stringify(data));
                localStorage.setItem(cacheExpiryKey, (Date.now() + cacheDuration).toString());
            } catch (err) {
                console.error('Error writing to localStorage:', err);
            }
        };

        const fetchSliderData = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/get_page_slider`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        page_name: title || 'home',
                    })
                });

                if (!response.ok) {
                    // Don't throw error for 404 or empty responses
                    if (response.status === 404) {
                        console.log("No slider data found for this page");
                        const noData = null;
                        setCachedData(noData);
                        setSliderData(noData);
                        setLoading(false);
                        return;
                    }
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log("Fetched slider data:", data);

                if (data.status && data.data && data.data.images && data.data.images.length > 0) {
                    setCachedData(data.data);
                    setSliderData(data.data);
                } else {
                    // No data available, but not an error
                    console.log("No slider images available");
                    const noData = null;
                    setCachedData(noData);
                    setSliderData(noData);
                }
            } catch (err) {
                // Only set error for actual network failures or server errors
                if (err.message.includes('Failed to fetch') || err.message.includes('Network')) {
                    setError('Network error: Unable to fetch slider data');
                } else if (!err.message.includes('HTTP error! status: 404')) {
                    setError(err.message);
                }
                console.error("Error fetching slider data:", err);
            } finally {
                setLoading(false);
            }
        };
        const cachedData = getCachedData();
        if (cachedData !== null) {
            setSliderData(cachedData);
            setLoading(false);
        } else {
            fetchSliderData();
        }
    }, [title]);

    if (loading) {
        return (
            <div className="pt-[74px] bg-gray-100 w-full h-[250px] sm:h-[300px] md:h-[400px] lg:h-[500px] xl:h-[547px] flex items-center justify-center">
                <div className="text-center px-4">
                    <div className="loader-dot-wave mt-4 flex justify-center items-center space-x-2">
                        <span className="dot"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                    </div>
                    <style>
                        {`
                .loader-dot-wave .dot {
                  width: 12px;
                  height: 12px;
                  background: #d9b76f;
                  border-radius: 50%;
                  display: inline-block;
                  animation: dotWave 1s infinite;
                  margin-right: 4px;
                }
                .loader-dot-wave .dot:nth-child(2) {
                  animation-delay: 0.2s;
                }
                .loader-dot-wave .dot:nth-child(3) {
                  animation-delay: 0.4s;
                }
                .loader-dot-wave .dot:nth-child(4) {
                  animation-delay: 0.6s;
                }
                @keyframes dotWave {
                  0%, 60%, 100% {
                    transform: initial;
                    opacity: 1;
                  }
                  30% {
                    transform: translateY(-12px) scale(1.2);
                    opacity: 0.7;
                  }
                }
                `}
                    </style>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pt-[74px] bg-gray-100 min-h-[300px] flex items-center justify-center">
                <div className="text-center text-red-600 px-4">
                    <p>Error: {error}</p>
                </div>
            </div>
        );
    }

    // Show banner with title when no slider data exists (not an error state)
    if (!sliderData || !sliderData.images || sliderData.images.length === 0) {
        return (
            <div className="pt-[74px] h-[250px] sm:h-[300px] md:h-[400px] lg:h-[500px] xl:h-[547px] bg-gray-100">
                <div className="flex flex-col justify-center items-center gap-6 py-12 sm:py-16 md:py-20 px-4">
                    <h1 className="text-[20px] sm:text-[24px] md:text-[36px] lg:text-[48px] font-prate text-heading tracking-[1.44px] text-center leading-tight">
                        {title || 'Home'}
                    </h1>
                    <span className="text-heading font-inter text-[12px] sm:text-[14px] md:text-[16px] font-semibold text-center">
                        <span className="pr-2 sm:pr-4 md:pr-[35px]">Home</span> | <span className="pl-2 sm:pl-4 md:pl-[35px]">{title || 'Page'}</span>
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-0">
            <Swiper
                spaceBetween={0}
                centeredSlides={true}
                autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                }}
                pagination={{
                    clickable: true,
                }}
                navigation={true}
                modules={[Autoplay, Pagination, Navigation]}
                className="mySwiper"
            >
                {sliderData.images.map((imageUrl, index) => (
                    <SwiperSlide key={index}>
                        <div className="relative w-full h-[250px] sm:h-[300px] md:h-[400px] lg:h-[500px] xl:h-[547px]">
                            <img
                                src={imageUrl}
                                alt={`Slider Image ${index + 1}`}
                                className="object-center w-full h-full object-cover"
                                loading={index === 0 ? "eager" : "lazy"}
                            />
                            <div className="absolute inset-0 bg-white/5 bg-opacity-30 flex items-center justify-center">
                                <div className="text-center text-black px-4 max-w-4xl mx-auto">
                                    <h1 className="text-[20px] sm:text-[24px] md:text-[32px] lg:text-[40px] xl:text-[48px] font-prate tracking-[1.44px] mb-2 sm:mb-3 md:mb-4 leading-tight">
                                        {sliderData.page_name || title}
                                    </h1>
                                    <span className="font-inter text-[12px] sm:text-[14px] md:text-[16px] font-semibold block sm:inline">
                                        <span className="pr-2 sm:pr-4 md:pr-[35px]">Home</span>
                                        <span className="hidden sm:inline">|</span>
                                        <span className="block sm:inline mt-1 sm:mt-0">
                                            <span className="pl-2 sm:pl-4 md:pl-[35px]">{sliderData.page_name || title}</span>
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
            <style>{`
                .swiper-pagination {
                    bottom: 15px !important;
                }
                
                .swiper-pagination-bullet {
                    background: white;
                    opacity: 0.7;
                    width: 8px;
                    height: 8px;
                    margin: 0 3px !important;
                }
                
                @media (min-width: 640px) {
                    .swiper-pagination-bullet {
                        width: 10px;
                        height: 10px;
                        margin: 0 4px !important;
                    }
                    .swiper-pagination {
                        bottom: 20px !important;
                    }
                }
                
                .swiper-pagination-bullet-active {
                    background: #fff;
                    opacity: 1;
                }
                
                .swiper-button-next,
                .swiper-button-prev {
                    color: white;
                    width: 30px;
                    height: 30px;
                    margin-top: -15px;
                    transition: all 0.3s ease;
                }
                
                .swiper-button-next:hover,
                .swiper-button-prev:hover {
                    transform: scale(1.1);
                }
                
                @media (max-width: 480px) {
                    .swiper-button-next,
                    .swiper-button-prev {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default SectionBanner;