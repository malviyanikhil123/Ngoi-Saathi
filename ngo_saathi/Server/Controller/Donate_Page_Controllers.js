import {DonationCard} from '../Models/Donate_Page.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get donation cards from both database and JSON file
export const getDonationCards = async (req, res) => {
  try {
    // First, get cards from the database
    const donationCardsDB = await DonationCard.find();
    
    // Then, get cards from the JSON file
    const donateCardFilePath = path.join(__dirname, '../Data/Donate_Card.json');
    let donationCardsJSON = [];
    
    if (fs.existsSync(donateCardFilePath)) {
      try {
        const fileData = fs.readFileSync(donateCardFilePath, 'utf8');
        donationCardsJSON = JSON.parse(fileData);
      } catch (fileError) {
        console.error('Error reading Donate_Card.json:', fileError);
      }
    }
    
    // Combine cards from both sources, remove duplicates based on some criteria
    // For simplicity, we'll just concatenate them
    const combinedCards = [...donationCardsDB, ...donationCardsJSON];
    
    res.status(200).json({ donationCards: combinedCards });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Get Donation Card by ID
export const getDonationCardById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const donationCard = await DonationCard.findById(id);
    
    if (!donationCard) {
      return res.status(404).json({ message: 'Donation card not found' });
    }
    
    res.status(200).json({ donationCard });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Get Donation Cards by Category
export const getDonationCardsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    const donationCards = await DonationCard.find({
      'donation_card.Category': category
    });
    
    if (!donationCards || donationCards.length === 0) {
      return res.status(404).json({ message: `No donation cards found for category: ${category}` });
    }
    
    res.status(200).json({ donationCards });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Update donation amount raised
export const updateDonationAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Valid donation amount is required' });
    }
    
    const donationCard = await DonationCard.findById(id);
    
    if (!donationCard) {
      return res.status(404).json({ message: 'Donation card not found' });
    }
    
    // Update the raised amount
    donationCard.donation_card.Raised_Amount += Number(amount);
    
    await donationCard.save();
    
    res.status(200).json({ 
      message: 'Donation amount updated successfully',
      donationCard 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err });
  }
};

