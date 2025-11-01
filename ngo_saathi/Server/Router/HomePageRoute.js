import express from "express";
import {
    HomePage,
    newsletter,
} from '../Controller/Home_Page_controllers.js';

const router = express.Router();

router.get("/volunteerStory", HomePage); // Correctly using the controller function
router.post("/newsletter", newsletter); // Correctly using the controller function

export default router;

