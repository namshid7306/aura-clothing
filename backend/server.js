import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import connectDB from './config/database.js';
import authroutes from './routes/adminAuthroutes.js';
import cors from 'cors';
import adminProductRoutes from "./routes/adminProductroutes.js";
import userAuthRoutes from "./routes/userAuthRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import adminCustomerRoutes from "./routes/adminCustomerRoutes.js";
import categoryRoutes from "./routes/adminCategoryRoutes.js"
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import couponRoutes from "./routes/couponRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import adminReportRoutes from "./routes/adminReportRoutes.js";

const app = express();

connectDB();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());


const Port = process.env.PORT

app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin", authroutes)
app.use("/api/users", userAuthRoutes)
app.use("/api/cart", cartRoutes );

app.use("/api/orders", orderRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/admin/customers", adminCustomerRoutes);
app.use("/api/admin/categories", categoryRoutes);
app.use("/api/admin", adminDashboardRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/products", productRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/feedbacks", feedbackRoutes);
app.use("/api/admin", adminReportRoutes);
app.listen(Port,() => {
    console.log(`Server is Running at Port ${Port}`);
})

