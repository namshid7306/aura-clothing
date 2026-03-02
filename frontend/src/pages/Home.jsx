import React from 'react'
import Navbar from '../component/Navbar'
import Hero from '../component/Hero'
import Exclusive from '../component/Exclusive'
import Jackets from '../component/Jackets'
import Footer from '../component/Footer'

const Home = () => {
  return (
    <div>
      <Navbar />
      <Hero />
      <Exclusive />
      <Jackets />
      <Footer />
    </div>
  )
}

export default Home