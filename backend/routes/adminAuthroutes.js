import express from "express";
import { adminLogin } from "../controllers/adminAuthcontroller.js";

const router = express.Router();

// Admin login route
router.post("/a-login", adminLogin);

export default router;
