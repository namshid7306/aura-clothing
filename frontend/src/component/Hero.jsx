import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { assets } from '../assets/assets';
import { Link } from 'react-router-dom';

const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef(null);

  // Smooth spring configuration for the luxury cursor
  const cursorX = useSpring(0, { stiffness: 500, damping: 35 });
  const cursorY = useSpring(0, { stiffness: 500, damping: 35 });

  // Scroll animations for parallax depth
  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 600], [0, 150]);
  const imgScale = useTransform(scrollY, [0, 600], [1, 1.15]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    
    // Normalize mouse position for the glare effect (0 to 1)
    const x = (e.clientX - left) / width;
    const y = (e.clientY - top) / height;
    
    setMousePosition({ x, y });
    
    // Update spring cursor
    cursorX.set(e.clientX);
    cursorY.set(e.clientY);
  };

  const floatTransition = {
  duration: 2.8,
  repeat: Infinity,
  ease: "easeInOut"
};


  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="relative w-full h-screen overflow-hidden bg-[#e5e5e5] flex items-center justify-center cursor-default"
    >
      {/* Background Image Container with Reveal Animation */}
      <motion.div 
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        style={{ scale: imgScale }}
        className="absolute inset-0 z-0"
      >
        <img
          src={assets.main} 
          alt="Aura New Collection"
          className="w-full h-full object-cover grayscale-20 contrast-110"
        />
        
        {/* Dynamic Light/Glare Effect following mouse */}
        <motion.div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
          style={{
            background: `radial-gradient(circle at ${mousePosition.x * 100}% ${mousePosition.y * 100}%, rgba(255,255,255,0.12) 0%, transparent 50%)`
          }}
        />
        
        {/* Subtle Bottom Vignette to match your screenshot */}
        <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
      </motion.div>

      {/* Main Content Area */}
      <motion.div 
        style={{ y: yParallax, opacity: contentOpacity }}
        className="relative z-10 text-center px-6 flex flex-col items-center"
      >
        {/* Floating Pill Tag */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mb-8"
        >
          <span className="px-5 py-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-[10px] font-bold tracking-[0.3em] uppercase text-white shadow-xl">
            New Collection 2026
          </span>
        </motion.div>
        
        {/* Main Title - Matching the typography in your image */}
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="text-6xl md:text-[120px] font-light text-white tracking-tight leading-none mb-6 flex flex-col md:flex-row items-center gap-x-6"
        >
          <span className="font-light tracking-tighter">MODERN</span>
          <span className="font-serif italic font-normal opacity-90">AESTHETIC</span>
        </motion.h1>
        
        {/* Subtext */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="text-white max-w-lg mx-auto text-sm md:text-base font-light leading-relaxed mb-10 tracking-wide "
        >
          Experience modern fashion crafted with precision, where timeless style meets everyday elegance.

        </motion.p>

       <motion.div 
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 1.3, duration: 0.8 }}
  className="flex flex-col sm:flex-row gap-4 justify-center items-center"
> 
  <Link to="/men">
    <motion.button
      animate={{ y: [0, -12, 0] }} // ONLY up-down
      transition={{ ...floatTransition, delay: 1.5 }}
      whileHover={{ scale: 1.05, y: 0 }}
      className="min-w-[180px] px-8 py-3.5 bg-white text-black text-sm font-semibold rounded-full hover:bg-black hover:text-white transition-all duration-75 shadow-lg"
    >
      Explore Men
    </motion.button>
  </Link>

  <Link to="/women">
    <motion.button
      animate={{ y: [0, -12, 0] }} // ONLY up-down
      transition={{ ...floatTransition, delay: 1.8 }}
      whileHover={{ scale: 1.05, y: 0 }}
      className="min-w-[180px] px-8 py-3.5 bg-transparent text-white border border-white/40 rounded-full hover:bg-white/10 backdrop-blur-sm transition-all duration-75 text-sm font-medium shadow-lg"
    >
      Explore Women
    </motion.button>
  </Link>
</motion.div>



      </motion.div>

      {/* Scroll Indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] text-white/60 uppercase tracking-[0.4em] font-medium">Scroll</span>
        <motion.div 
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ArrowDown size={14} className="text-white/60" />
        </motion.div>
      </motion.div>

      
    </section>
  );
};

export default Hero;