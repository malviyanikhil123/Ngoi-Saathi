import jwt from 'jsonwebtoken';
import NGOAuth from '../Models/NGO_Auth.js';
import dotenv from 'dotenv';

dotenv.config();

// Protect routes - verify token
export const protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ngo-saathi-secret');

      // Get NGO from token
      req.ngo = await NGOAuth.findById(decoded.id).select('-password');

      if (!req.ngo) {
        return res.status(401).json({ message: 'Not authorized, NGO not found' });
      }

      next();
    } catch (error) {
      console.error('Error in auth middleware:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Check if NGO is verified
export const isVerified = (req, res, next) => {
  // Always pass through, verification check is disabled
  next();
}; 