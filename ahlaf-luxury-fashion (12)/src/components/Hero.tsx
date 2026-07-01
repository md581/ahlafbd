import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

interface HeroProps {
  onShopClick: () => void;
  onExploreClick: () => void;
}

export default function Hero({ onShopClick, onExploreClick }: HeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);

  const bgSlides = [
    // Stunning dark luxury fashion backdrops
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1600',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1600',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1600',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % bgSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [bgSlides.length]);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-brand-black pt-28 sm:pt-32"
    >
      {/* Dynamic Background Image Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.35, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${bgSlides[activeSlide]})` }}
          />
        </AnimatePresence>
        {/* Luxury Radial & Linear Vignettes */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/80 to-transparent" />
        <div className="absolute inset-0 bg-radial-vignette opacity-85" />
      </div>

      {/* Decorative Golden Ratio Spiral (from official AHLAF logo) */}
      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none opacity-20 overflow-hidden">
        <svg
          className="w-[140%] h-[140%] max-w-[1200px] max-h-[1200px] animate-spin-slow text-brand-gold"
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Golden Spiral Path */}
          <path
            d="M 200 200 A 10 10 0 0 1 200 210 A 20 20 0 0 1 180 200 A 40 40 0 0 1 200 160 A 80 80 0 0 1 280 200 A 160 160 0 0 1 200 360 A 320 320 0 0 1 -120 200 A 640 640 0 0 1 200 -440"
            stroke="currentColor"
            strokeWidth="0.5"
            strokeDasharray="4 4"
          />
          {/* Golden Ratio Squares Grid */}
          <rect x="180" y="160" width="40" height="40" stroke="currentColor" strokeWidth="0.25" />
          <rect x="180" y="200" width="20" height="20" stroke="currentColor" strokeWidth="0.25" />
          <rect x="200" y="200" width="10" height="10" stroke="currentColor" strokeWidth="0.25" />
          <rect x="180" y="160" width="80" height="80" stroke="currentColor" strokeWidth="0.25" />
          <rect x="180" y="120" width="160" height="160" stroke="currentColor" strokeWidth="0.25" />
          <rect x="40" y="120" width="320" height="320" stroke="currentColor" strokeWidth="0.25" />
          <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="0.2" />
        </svg>
      </div>

      {/* Floating Sparkles Background */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div className="absolute top-[25%] left-[15%] w-1.5 h-1.5 bg-brand-gold rounded-full animate-ping opacity-60" />
        <div className="absolute top-[40%] right-[20%] w-1 h-1 bg-brand-gold rounded-full animate-ping delay-1000 opacity-40" />
        <div className="absolute bottom-[30%] left-[25%] w-2 h-2 bg-brand-gold rounded-full animate-pulse delay-500 opacity-30" />
        <div className="absolute bottom-[20%] right-[30%] w-1.5 h-1.5 bg-brand-gold rounded-full animate-ping delay-2000 opacity-50" />
      </div>

      {/* Content Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-20 flex flex-col items-center">
        {/* Premium Brand Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="mb-6 flex items-center justify-center space-x-1 border-b border-brand-gold/30 pb-3"
        >
          <Sparkles className="w-4 h-4 text-brand-gold animate-pulse" />
          <span className="font-sans text-xs tracking-[0.35em] uppercase text-brand-gold-light font-medium">
            Style That Defines You
          </span>
          <Sparkles className="w-4 h-4 text-brand-gold animate-pulse delay-300" />
        </motion.div>

        {/* Brand Logo Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className="flex flex-col items-center mb-8 relative group"
        >
          {/* Gleam light sweep effect */}
          <div className="absolute -inset-x-12 inset-y-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-[2000ms] ease-out" />
          
          <h1 className="font-cinzel text-6xl sm:text-7xl md:text-9xl font-black tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-brand-ivory via-brand-gold-light to-brand-gold select-none filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] pr-[-0.3em]">
            AHLAF
          </h1>
          <p className="font-sans text-[11px] sm:text-xs tracking-[0.45em] uppercase text-brand-gold-light/95 font-medium mt-3 select-none">
            Transforming Shopping Into An Experience
          </p>
        </motion.div>

        {/* Dynamic Taglines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="max-w-2xl mt-4 mb-10"
        >
          <h2 className="font-playfair text-xl sm:text-2xl md:text-3xl font-light tracking-wide text-brand-ivory/95">
            PREMIUM FASHION FOR MEN & WOMEN
          </h2>
          <div className="h-[1px] w-16 bg-brand-gold/40 mx-auto my-5" />
          <p className="font-sans text-xs sm:text-sm text-brand-ivory/75 font-light tracking-widest leading-relaxed">
            Experience the finest collection of premium quality linen, fine cotton, and designer couture, tailored to perfection and designed to elevate your personal style journey.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          <button
            id="hero-shop-collection"
            onClick={onShopClick}
            className="group w-full sm:w-60 flex items-center justify-center space-x-3 px-8 py-4 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 gold-button-glow rounded-none cursor-pointer"
          >
            <span>Shop Collection</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
          </button>
          
          <button
            id="hero-explore-collection"
            onClick={onExploreClick}
            className="w-full sm:w-60 flex items-center justify-center px-8 py-4 bg-transparent text-brand-ivory font-sans text-xs tracking-widest uppercase font-semibold border border-brand-ivory/30 hover:border-brand-gold hover:text-brand-gold transition-all duration-300 rounded-none cursor-pointer"
          >
            Explore Collection
          </button>
        </motion.div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-10 left-0 right-0 z-20 flex justify-center space-x-3">
        {bgSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveSlide(index)}
            className={`h-1.5 rounded-full transition-all duration-500 focus:outline-none ${
              activeSlide === index ? 'w-8 bg-brand-gold' : 'w-2 bg-brand-ivory/30'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
