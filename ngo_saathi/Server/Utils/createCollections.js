import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Load environment variables
dotenv.config();

// Get Models directory path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const modelsDirectory = path.join(__dirname, '..', 'Models');

async function createCollection(modelName, collectionName) {
  try {
    await mongoose.connection.createCollection(collectionName);
    (`Collection '${collectionName}' created successfully`);
  } catch (error) {
    if (error.code === 48) { // Collection already exists
      (`Collection '${collectionName}' already exists`);
    } else {
      console.error(`Error creating collection '${collectionName}':`, error);
    }
  }
}

async function createCollections() {
  const mongodbUrl = process.env.mongo_db_url;
  
  if (!mongodbUrl) {
    console.error('MongoDB connection URL not found in environment variables');
    process.exit(1);
  }

  try {
    // Connect to MongoDB
    await mongoose.connect(mongodbUrl);
    ('Connected to MongoDB');
    
    // Get all model files
    const modelFiles = fs.readdirSync(modelsDirectory).filter(file => 
      file.endsWith('.js') && !file.startsWith('.')
    );
    
    ('Found model files:', modelFiles);
    
    // Map of model names to collection names
    const collections = [
      { model: 'NGO_Auth', collection: 'ngo_auths' },
      { model: 'NGO_Details', collection: 'ngo_details' },
      { model: 'NGO_Campaign', collection: 'ngo_campaigns' },
      { model: 'NGO_Event', collection: 'ngo_events' },
      { model: 'NGO_Resource', collection: 'ngo_resources' },
      { model: 'NGO_Volunteer', collection: 'ngo_volunteers' },
      { model: 'NGO_Analytics', collection: 'ngo_analytics' },
      { model: 'User_Credentials', collection: 'user_credentials' },
      { model: 'Donation_History', collection: 'donation_histories' },
      { model: 'Donation_Section_cards', collection: 'donation_section_cards' },
      { model: 'contact_section', collection: 'contact_sections' },
      { model: 'Tesimonial_Card', collection: 'testimonial_cards' },
      { model: 'NewsLetter_Section', collection: 'newsletter_sections' }
    ];
    
    // Import all model files
    for (const file of modelFiles) {
      try {
        (`Importing model from ${file}...`);
        await import(`../Models/${file}`);
      } catch (error) {
        console.error(`Error importing model from ${file}:`, error);
      }
    }
    
    // Create collections
    for (const { model, collection } of collections) {
      await createCollection(model, collection);
    }
    
    // Get all collections in the database
    const db = mongoose.connection.db;
    const dbCollections = await db.listCollections().toArray();
    const collectionNames = dbCollections.map(col => col.name);
    
    ('All collections in database:', collectionNames);
    
  } catch (error) {
    console.error('Error creating collections:', error);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    ('MongoDB connection closed');
  }
}

// Run the creation process
createCollections(); 