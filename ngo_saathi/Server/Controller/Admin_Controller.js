import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Get admin credentials from environment variables
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'NGOSathi.Platform@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'etodcbueudqnfand'; // Default password for development

// Generate JWT token for admin
const generateAdminToken = () => {
  return jwt.sign({ role: 'admin' }, process.env.JWT_SECRET || 'ngo-saathi-admin-secret', {
    expiresIn: '1d',
  });
};

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if email and password match
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Generate token
      const token = generateAdminToken();
      
      // Return success with token
      return res.status(200).json({
        token,
        email: ADMIN_EMAIL,
        name: 'Admin',
        message: 'Admin login successful'
      });
    }
    
    // Return error for invalid credentials
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    console.error('Error in admin login:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
}; 