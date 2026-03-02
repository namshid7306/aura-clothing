import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import ProductList from "./pages/ProductList"
import { assets } from "./assets/assets"

import Admin_Login from './admin pages/Admin_Login'
import Admin_Dashboard from './admin pages/Admin_Dashboard'
import Admin_Products from './admin pages/Admin_Products'
import Admin_Orders from './admin pages/Admin_Orders'
import Admin_Customers from './admin pages/Admin_Customers'
import Admin_Category from './admin pages/Admin_Category'
import Admin_Reports from './admin pages/Admin_Reports'
import Admin_Coupons from './admin pages/Admin_Coupons'
import Admin_Sales from "./admin pages/Admin_Sales";


import Userlogin from './pages/userlogin'
import Usersignup from './pages/Usersignup'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from "./pages/Checkout";
import Wallet from './pages/Wallet'
import OrderSuccess from './pages/OrderSuccess'
import Orders from './pages/Orders'
import Wishlist from './pages/Wishlist'
import Profile from './pages/Profile'
import TransactionHistory from "./pages/TransactionHistory";
import ForgotPassword from './pages/ForgotPassword'


// import OrderDetails from './pages/OrderDetails'


const App = () => {
  return (
    <Routes>
      <Route path='/' element={<Home />} />

      {/*  CATEGORY PLP ROUTES */}
      <Route
        path="/men"
        element={
          <ProductList
            category="men"
            heroImage={assets.men_hero}
          />
        }
      />

      <Route
        path="/women"
        element={
          <ProductList
            category="women"
            heroImage={assets.women_hero}
          />
        }
      />

      <Route
        path="/kids"
        element={
          <ProductList
            category="kids"
            heroImage={assets.kids_hero}
          />
        }
      />

     

      {/*  ADMIN */}
      <Route path='/a-login' element={<Admin_Login />} />
      <Route path='/a-dash' element={<Admin_Dashboard />} />
      <Route path='/a-products' element={<Admin_Products />} />
      <Route path='/a-orders' element={<Admin_Orders />} />
      <Route path='/a-customers' element={<Admin_Customers />} />
      <Route path='/a-category' element={<Admin_Category />} />
      <Route path='/a-reports' element={<Admin_Reports />} />
      <Route path="/a-coupons" element={<Admin_Coupons />} />
      <Route path="/a-sales" element={<Admin_Sales />} />


       {/*  USER AUTH */}
      <Route path="/login" element={<Userlogin />} />
      <Route path="/signup" element={<Usersignup />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/Orders" element={<Orders />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/transactions" element={<TransactionHistory />} />
      <Route path="/forgot-password" element={<ForgotPassword/>} />
      
      {/* <Route path="/orders/:orderId" element={<OrderDetails />} /> */}

    </Routes>
  )
}

export default App
