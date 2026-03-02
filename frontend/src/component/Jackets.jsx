import React from 'react'
import { assets } from '../assets/assets'

const Jackets = () => {
  return (
    <div className='pt-2 relative overflow-hidden'>
      <img className='w-full h-screen object-cover' src={assets.jack_1} alt="" />
      <div className="absolute top-10 right-10 flex flex-col gap-4 text-white drop-shadow-lg">
        <h1 className="text-5xl font-semibold">JACKETS AND COATS</h1>
        <p className="text-sm font-semibold leading-6">Hefty coats and jackets crafted to withstand the elements — built from<br />
          durable, hard-wearing materials like wool, leather, and waxed cotton.<br />
          Designed for lasting comfort and rugged protection, each piece blends<br />
          timeless style with everyday functionality.</p>
        <button className="px-5 py-2 border border-white text-white text-sm tracking-widest hover:bg-white hover:text-black duration-700">SHOP NOW</button>
      </div>
    </div>
  )
}

export default Jackets
