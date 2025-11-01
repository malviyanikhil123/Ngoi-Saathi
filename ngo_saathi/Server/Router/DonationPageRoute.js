import express from 'express';
import {  
  getDonationCards,
  getDonationCardById,
  getDonationCardsByCategory,
  updateDonationAmount
} from '../Controller/Donate_Page_Controllers.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Get all donation cards
router.get('/donation-cards', getDonationCards);

// Get donation cards from JSON file directly
router.get('/donation-cards-json', (req, res) => {
  try {
    const donateCardFilePath = path.join(__dirname, '../Data/Donate_Card.json');
    
    if (fs.existsSync(donateCardFilePath)) {
      const fileData = fs.readFileSync(donateCardFilePath, 'utf8');
      const donationCards = JSON.parse(fileData);
      res.status(200).json({ donationCards });
    } else {
      res.status(404).json({ message: 'Donate_Card.json file not found' });
    }
  } catch (err) {
    console.error('Error reading Donate_Card.json:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get donation card by ID
router.get('/donation-cards/:id', getDonationCardById);

// Get donation cards by category
router.get('/donation-cards/category/:category', getDonationCardsByCategory);

// Update donation amount
router.post('/donation-cards/:id/donate', updateDonationAmount);

export default router;
