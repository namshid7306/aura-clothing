import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <WishlistProvider>
  <CartProvider>
    <App />
  </CartProvider>
  </WishlistProvider>
  </BrowserRouter>,
)