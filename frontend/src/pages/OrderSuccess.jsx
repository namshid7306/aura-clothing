import Navbar from "../component/Navbar";
import Footer from "../component/Footer";
import { Link } from "react-router-dom";

const OrderSuccess = () => {
  return (
    <>
      <Navbar />

      <div className="max-w-[900px] mx-auto px-6 pt-32 pb-24 text-center">
        <div className="border rounded-xl p-12">
          <div className="text-green-600 text-5xl mb-4">✓</div>

          <h1 className="text-2xl font-medium mb-2">
            Order Placed Successfully
          </h1>

          <p className="text-sm text-gray-500 mb-8">
            Thank you for shopping with us. Your order has been confirmed.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/orders"
              className="border border-black px-6 py-3 text-sm hover:bg-black hover:text-white transition"
            >
              View Orders
            </Link>

            <Link
              to="/"
              className="border px-6 py-3 text-sm hover:border-black transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default OrderSuccess;
