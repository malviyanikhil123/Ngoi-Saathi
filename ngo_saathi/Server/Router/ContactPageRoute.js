import express from "express";
import saveMessage from "../Controller/Contact_Page_controller.js";

const router = express.Router();

router.post("/contact", saveMessage); // Correctly using the controller function

export default router;