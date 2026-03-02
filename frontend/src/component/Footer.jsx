import React from "react";
import { Instagram, Facebook, Twitter, Youtube, ArrowRight } from "lucide-react";
import { assets } from "../assets/assets";

const Footer = () => {

  const footerSections = [
    {
      title: "Shop",
      links: ["women", "men", "kids", "home", "aura collectives"]
    },
    {
      title: "Customer Care",
      links: ["return your order", "delivery information", "returns information", "frequently asked questions", "contact us"]
    },
    {
      title: "Privacy & Legal",
      links: ["privacy policy", "terms & conditions", "about cookies", "terms of use", "product"]
    },
    {
      title: "Help",
      links: ["customer service", "find a store", "secure shopping", "cookie notice", "cookie settings"]
    }
  ];

  return (
    <footer className="bg-black text-white px-6 md:px-16 py-20 font-sans selection:bg-white selection:text-black">
      {/* Newsletter / CTA Section for Modernity */}
      <div className="max-w-7xl mx-auto border-b border-white/10 pb-16 mb-16 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className="text-2xl md:text-3xl font-light tracking-tight">Join the Aura collective.</h3>
          <p className="text-gray-400 mt-2 text-sm">Stay updated on new arrivals and exclusive offers.</p>
        </div>
        <div className="w-full lg:w-auto flex border-b border-white/30 focus-within:border-white transition-colors duration-300 py-2">
          <input 
            type="email" 
            placeholder="Your email address" 
            className="bg-transparent border-none outline-none text-sm w-full lg:w-64 placeholder:text-gray-600"
          />
          <button className="group flex items-center gap-2 text-xs uppercase tracking-widest font-bold">
            Subscribe <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* TOP LINKS */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-8 mb-20">
        {footerSections.map((section, idx) => (
          <div key={idx} className="flex flex-col gap-6">
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-gray-500">
              {section.title}
            </h4>
            <ul className="space-y-3">
              {section.links.map((link, lIdx) => (
                <li 
                  key={lIdx} 
                  className="text-sm text-gray-400 hover:text-white transition-all duration-300 cursor-pointer w-fit relative group"
                >
                  <span className="capitalize">{link}</span>
                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-white transition-all duration-300 group-hover:w-full"></span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* BOTTOM BAR */}
      <div className="max-w-7xl mx-auto pt-10 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-10">
          
          {/* LOGO + COPYRIGHT */}
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="h-16 flex items-center opacity-90 hover:opacity-100 transition-opacity">
              <img
                src={assets.logo1}
                alt="Aura logo"
                className="h-full w-auto object-contain brightness-0 invert"
              />
            </div>
            <p className="text-[10px] uppercase tracking-widest text-gray-600 text-center md:text-left leading-relaxed">
              © {new Date().getFullYear()} Aura Fashion. <br className="md:hidden" />
              Content property of Aura Fashion. All rights reserved.
            </p>
          </div>

          {/* SOCIAL ICONS */}
          <div className="flex gap-8">
            {[
              { icon: <Instagram size={20} />, label: "Instagram" },
              { icon: <Facebook size={20} />, label: "Facebook" },
              { icon: <Twitter size={20} />, label: "Twitter" },
              { icon: <Youtube size={20} />, label: "Youtube" }
            ].map((social, i) => (
              <a 
                key={i} 
                href="#" 
                className="text-gray-500 hover:text-white transform hover:-translate-y-1 transition-all duration-300 ease-out"
                aria-label={social.label}
              >
                {social.icon}
              </a>
            ))}
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;