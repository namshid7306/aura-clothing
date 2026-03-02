import React, { useState, useEffect } from 'react';
import { LucideArrowUpRight } from 'lucide-react';
import { assets } from '../assets/assets';

// ================= CARD =================
const ExclusiveCard = ({ title, subtitle, category, onHoverChange, type }) => {
  return (
    <div 
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className="relative flex-1 group overflow-hidden border-r border-black/5 last:border-r-0 h-[70vh] md:h-screen transition-all duration-700 ease-in-out hover:flex-[1.5]"
    >
      {/* Background Image */}
      <div className="absolute inset-0 grayscale group-hover:grayscale-0 transition-all duration-1000 ease-in-out">
        <img 
          src={assets[type]}   // ✅ USING ASSETS DIRECTLY
          alt={title} 
          className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-white/20 group-hover:bg-transparent transition-colors duration-700" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 p-10 flex flex-col justify-between z-10 pointer-events-none">
        <div className="flex justify-between items-start opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <span className="text-[10px] tracking-[0.3em] uppercase font-medium text-black bg-white px-3 py-1">
            {category}
          </span>
          <LucideArrowUpRight size={20} className="text-black" />
        </div>

        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
          <h2 className="text-4xl md:text-5xl font-light tracking-tighter text-black mb-2">
            {title}
          </h2>
          <p className="text-sm text-black/60 max-w-[200px] leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Bottom Line */}
      <div className="absolute bottom-0 left-0 h-1 bg-black w-0 group-hover:w-full transition-all duration-700 ease-in-out" />
    </div>
  );
};

// ================= CURSOR =================
const SimpleCursor = ({ isHovering }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [trailingPos, setTrailingPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  useEffect(() => {
    const followMouse = () => {
      setTrailingPos(prev => ({
        x: prev.x + (position.x - prev.x) * 0.15,
        y: prev.y + (position.y - prev.y) * 0.15,
      }));
      requestAnimationFrame(followMouse);
    };
    const frame = requestAnimationFrame(followMouse);
    return () => cancelAnimationFrame(frame);
  }, [position]);

  return (
    <>
      <div 
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-black rounded-full pointer-events-none z-100"
        style={{ transform: `translate3d(${position.x - 3}px, ${position.y - 3}px, 0)` }}
      />
      <div 
        className={`fixed top-0 left-0 rounded-full border border-black/20 pointer-events-none z-99 transition-all duration-500 ${
          isHovering ? 'w-12 h-12 -translate-x-6 -translate-y-6 opacity-100' : 'w-8 h-8 -translate-x-4 -translate-y-4 opacity-0'
        }`}
        style={{ transform: `translate3d(${trailingPos.x}px, ${trailingPos.y}px, 0)` }}
      />
    </>
  );
};

// ================= MAIN SECTION =================
const Exclusive = () => {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <section className="relative w-full bg-white cursor-none">
      <SimpleCursor isHovering={isHovering} />

      <div className="flex flex-col md:flex-row w-full overflow-hidden">
        <ExclusiveCard 
          title="The Gent" 
          subtitle="Refined masculine staples for the modern minimalist."
          type="exclusive_1"   // ✅ KEY FROM ASSETS
          category="Editorial 01"
          onHoverChange={setIsHovering}
        />
        <ExclusiveCard 
          title="La Femme" 
          subtitle="Architectural silhouettes and effortless poise."
          type="exclusive_2"
          category="Editorial 02"
          onHoverChange={setIsHovering}
        />
        <ExclusiveCard 
          title="L'Enfant" 
          subtitle="Timeless pieces crafted for the next generation."
          type="exclusive_3"
          category="Editorial 03"
          onHoverChange={setIsHovering}
        />
      </div>
    </section>
  );
};

// ================= APP =================
export default function App() {
  return (
    <main className="min-h-screen bg-white font-sans selection:bg-black selection:text-white">
      <header className="py-24 px-10 flex justify-between items-end border-b border-black/5">
        <div>
          <p className="text-[10px] tracking-[0.4em] uppercase text-black/40 mb-2">Collections</p>
          <h1 className="text-6xl md:text-8xl font-light tracking-tighter text-black">The Edit.</h1>
        </div>
        <p className="hidden md:block text-sm text-black/40 max-w-[180px] text-right leading-relaxed italic">
          A focused selection of our most exclusive seasonal silhouettes.
        </p>
      </header>

      <Exclusive />

      <footer className="h-[30vh] flex items-center justify-center bg-white border-t border-black/5">
        <button className="text-[10px] tracking-[0.6em] uppercase hover:tracking-[0.8em] transition-all duration-500">
          View All Series
        </button>
      </footer>
    </main>
  );
}
