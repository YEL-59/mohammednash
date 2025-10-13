import React from 'react';

const Loader = ({ message = "", size = "md" }) => {
  // You can adjust these to match your design system/tailwind config
  const dotSizes = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4"
  };
  const gapSizes = {
    sm: "space-x-1",
    md: "space-x-2",
    lg: "space-x-3"
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 min-h-screen">
      <div className="mb-6">
        <img src="/logo1.png" alt="Loading..." className="w-48 md:w-64 mx-auto" />
      </div>
      <div className={`flex ${gapSizes[size]} loader-dot-wave`}>
        <span className={`${dotSizes[size]} bg-[#d9b76f] rounded-full inline-block dot`}></span>
        <span className={`${dotSizes[size]} bg-[#d9b76f] rounded-full inline-block dot`}></span>
        <span className={`${dotSizes[size]} bg-[#d9b76f] rounded-full inline-block dot`}></span>
        <span className={`${dotSizes[size]} bg-[#d9b76f] rounded-full inline-block dot`}></span>
      </div>
      <p className="mt-4 text-gray-600 font-medium">{message}</p>
      <style>{`
        .loader-dot-wave .dot {
          animation: dotWave 1s infinite;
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
      `}</style>
    </div>
  );
};

export default Loader;