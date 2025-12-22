"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

const HeroSection = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="relative flex flex-col items-start justify-center px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 text-white h-screen bg-black overflow-hidden">
      {/* Background Image with Effects */}
      <div className="absolute inset-0">
        <Image
          src="/kart1.jpg"
          alt="Hero Background"
          fill
          priority
          className="absolute inset-0 w-full h-full object-cover"
          quality={90}
        />
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-black/30 to-black/40"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        {/* Subtle Grain Effect */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 400 400%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%221%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.03%22/%3E%3C/svg%3E')] opacity-30"></div>
      </div>

      {/* Content */}
      <div className="relative mt-12 z-10 w-full max-w-7xl mx-auto">
        <div
          className={`space-y-6 transition-all duration-1000 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Content */}
          <div className="space-y-4 max-w-3xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold leading-tight">
              Everything Nepal Shops.
              <br />
              <span className="text-indigo-400">Kartmandu</span> Delivers.
            </h1>

            <p className="text-lg md:text-xl text-white/90 leading-relaxed max-w-2xl">
              Discover authentic Nepali products, daily essentials, electronics,
              fashion, and more — delivered fast, safe, and affordable across
              Nepal.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4">
              <button className="flex items-center justify-center gap-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-8 sm:px-10 font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 group w-full sm:w-auto">
                <span className="text-sm sm:text-base">Shop Now</span>
              </button>

              <button className="flex items-center justify-center gap-3 rounded-xl border-2 border-white text-white py-3 px-8 font-semibold hover:bg-white hover:text-gray-900 transition-all duration-300 hover:scale-105 backdrop-blur-sm bg-white/10 w-full sm:w-auto">
                <span className="text-sm sm:text-base">Explore Deals</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
