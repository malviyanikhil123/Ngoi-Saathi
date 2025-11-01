import express from "express";
import { saveUser } from "../Controller/Auth_Controller.js";

const router = express.Router();

router.post("/auth", saveUser);

export default router;
