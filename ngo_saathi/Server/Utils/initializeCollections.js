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

async function importModelFiles() {
  try {
    const modelFiles = fs.readdirSync(modelsDirectory).filter(file => 
      file.endsWith('.js') && !file.startsWith('.')
    );
    
    ('Found model files:', modelFiles);
    
    // Dynamically import all model files
    for (const file of modelFiles) {
      try {
        (`Importing model from ${file}...`);
        await import(`../Models/${file}`);
      } catch (error) {
        console.error(`Error importing model from ${file}:`, error);
      }
    }
    
    ('All models imported successfully');
  } catch (error) {
    console.error('Error reading models directory:', error);
  }
}

async function initializeCollections() {
  const mongodbUrl = process.env.mongo_db_url;
  
  if (!mongodbUrl) {
    console.error('MongoDB connection URL not found in environment variables');
    process.exit(1);
  }

  try {
    // Connect to MongoDB
    await mongoose.connect(mongodbUrl);
    ('Connected to MongoDB');
    
    // Import all model files to register schemas
    await importModelFiles();
    
    // Get all registered models
    const modelNames = mongoose.modelNames();
    ('Registered models:', modelNames);
    
    // Print collection info
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(col => col.name);
    
    ('Existing collections in database:', collectionNames);
    
    ('All collections initialized successfully');
  } catch (error) {
    console.error('Error initializing collections:', error);
  } finally {
    // Close the connection
    mongoose.connection.close();
    ('MongoDB connection closed');
  }
}

// Run the initialization
initializeCollections(); 