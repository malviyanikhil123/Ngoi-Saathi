import express from "express";
import { signup, login } from "../Controller/user_detail_controllers.js";

const router = express.Router();

router.post("/signup",  signup); // Apply register validation middleware

router.post("/login",  login); // Apply login validation middleware

// Example of protected route
// router.get("/profile", authenticateToken, (req, res) => {
//   res.status(200).json({ message: "Access granted to profile." });
// });

export default router;
