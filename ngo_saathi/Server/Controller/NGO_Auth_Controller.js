import NGOAuth from '../Models/NGO_Auth.js';
import NGODetails from '../Models/NGO_Details.js';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'ngo-saathi-secret', {
    expiresIn: '30d',
  });
};

// Configure nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Register NGO
export const registerNGO = async (req, res) => {
  try {
    console.log('Register NGO request received');
    
    // Get form data from request body
    const { 
      email, 
      password, 
      name,
      type,
      NGOregistrationNumber,
      establishedYear,
      categories,
      shortdescription,
      description,
      contactDetails,
      address,
      panNumber,
      twelveARegNumber,
      eightyGRegNumber,
      fcraNumber,
      gstin,
      bankDetails,
      fcraBankDetails,
      boardMembers,
      documentsBase64
    } = req.body;
    
    // Check if NGO already exists with this email
    const existingNGO = await NGOAuth.findOne({ email });
    
    if (existingNGO) {
      return res.status(400).json({ 
        message: 'An NGO with this email already exists. Please use a different email or login.' 
      });
    }
    
    // Check if registration number already exists
    const regNumberExists = await NGODetails.findOne({ NGOregistrationNumber });
    if (regNumberExists) {
      return res.status(400).json({ 
        message: 'An NGO with this registration number already exists.',
        error: 'DuplicateNGORegistrationNumber'
      });
    }

    // Generate a unique registration number for internal use
    const currentYear = new Date().getFullYear();
    const randomDigits = Math.floor(10000 + Math.random() * 90000); // 5-digit random number
    let registrationNumber = `NGO-${currentYear}-${randomDigits}`;
    
    // Verify registration number is unique
    const internalRegNumberExists = await NGOAuth.findOne({ registrationNumber });
    if (internalRegNumberExists) {
      // In the unlikely event of a collision, try again with a different number
      const newRandomDigits = Math.floor(10000 + Math.random() * 90000);
      registrationNumber = `NGO-${currentYear}-${newRandomDigits}`;
    }

    console.log(`Generated registration number: ${registrationNumber}`);
    
    // Set up document paths using the base64 data directly
    const placeholderDocument = 'https://via.placeholder.com/500x700?text=Document+Placeholder';
    
    // Use the base64 encoded documents directly
    const documentPaths = {
      registrationCertificate: documentsBase64?.registrationCertificate || placeholderDocument,
      panCard: documentsBase64?.panCard || placeholderDocument,
      twelveACertificate: documentsBase64?.twelveACertificate || placeholderDocument,
      eightyGCertificate: documentsBase64?.eightyGCertificate || placeholderDocument,
      bankStatement: documentsBase64?.bankStatement || placeholderDocument,
      moaAoa: documentsBase64?.moaAoa || placeholderDocument
    };
    
    // Create new NGO auth record - set to pending by default
    const ngoAuth = new NGOAuth({
      registrationNumber,
      email,
      password,
      name,
      isVerified: true, // Auto-verify email
      approvalStatus: 'pending', // Default status is pending
      isApproved: false // Requires admin approval
    });

    await ngoAuth.save();
    console.log(`Successfully saved NGO auth with registration number: ${registrationNumber}`);

    // Prepare goals (default if not provided)
    const goals = ["Sustainable Development", "Community Empowerment"];
    
    // Create a new NGO details record
    const newNGODetails = new NGODetails({
      name,
      type,
      registrationNumber,
      NGOregistrationNumber,
      establishedYear: parseInt(establishedYear),
      categories,
      contactDetails,
      address,
      panNumber,
      twelveARegNumber,
      eightyGRegNumber,
      fcraNumber: fcraNumber || undefined,
      gstin: gstin || undefined,
      bankDetails,
      fcraBankDetails,
      boardMembers,
      shortdescription,
      description,
      goals,
      documents: {
        registrationCertificate: documentPaths.registrationCertificate,
        panCard: documentPaths.panCard,
        twelveACertificate: documentPaths.twelveACertificate,
        eightyGCertificate: documentPaths.eightyGCertificate,
        bankStatement: documentPaths.bankStatement,
        moaAoa: documentPaths.moaAoa
      },
      ngo_card_img: 'https://via.placeholder.com/300', // Default placeholder since we no longer get this from client
      socialMedia: {},
      images: {
        logo: '',
        gallery: []
      },
      achievements: []
    });

    await newNGODetails.save();
    console.log(`Successfully saved NGO details with registration number: ${registrationNumber}`);

    // Send admin approval email with NGO details
    await sendAdminApprovalEmail(ngoAuth, newNGODetails, documentPaths);

    // Return success message but don't generate token since login is not allowed yet
    res.status(201).json({ 
      message: `NGO registered successfully! Your registration number is ${registrationNumber}. Your account is pending admin approval. You will receive an email once approved.`,
      registrationNumber: registrationNumber,
      status: 'pending'
    });
  } catch (error) {
    console.error('Error registering NGO:', error);
    
    // Check for MongoDB duplicate key error
    if (error.code === 11000) {
      const keyPattern = error.keyPattern;
      if (keyPattern && keyPattern.registrationNumber) {
        return res.status(400).json({ 
          message: 'An NGO with this registration number already exists. Please use a different registration number.',
          error: 'DuplicateRegistrationNumber'
        });
      } else if (keyPattern && keyPattern.email) {
        return res.status(400).json({ 
          message: 'An NGO with this email already exists. Please use a different email or login.',
          error: 'DuplicateEmail'
        });
      } else if (keyPattern) {
        // For other unique fields
        const field = Object.keys(keyPattern)[0];
        return res.status(400).json({
          message: `Duplicate value for field: ${field}. This value is already in use.`,
          error: `Duplicate${field.charAt(0).toUpperCase() + field.slice(1)}`
        });
      }
    }
    
    res.status(500).json({ 
      message: 'Server error during registration. Please try again later or contact support.',
      error: error.message 
    });
  }
};

// Send email to admin for NGO approval
const sendAdminApprovalEmail = async (ngoAuth, ngoDetails, documentPaths) => {
  try {
    // Get admin email from environment variables
    const adminEmail = process.env.EMAIL_USER;
    const serverURL = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 7773}`;
    
    if (!adminEmail) {
      console.error('Admin email not configured. Check your .env file.');
      return;
    }
    
    // Use JWT_SECRET as a simple token for quick action links
    // In production, you should use a more secure token generation method
    const quickActionToken = process.env.ADMIN_QUICK_ACTION_TOKEN || process.env.JWT_SECRET || 'ngo-saathi-secret';
    
    // Create quick action links (direct approval/rejection without login)
    const quickApproveLink = `${serverURL}/admin/quick-approve/${ngoAuth._id}/${quickActionToken}`;
    const quickRejectLink = `${serverURL}/admin/quick-reject/${ngoAuth._id}/${quickActionToken}`;
    
    // Format the date
    const formattedDate = new Date(ngoAuth.createdAt).toLocaleString();
    
    // Create HTML content for email with all NGO details
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; border: 1px solid #e6e6e6; border-radius: 5px;">
        <h1 style="color: #4285F4; text-align: center;">New NGO Registration Request</h1>
        <p>A new NGO has registered and is awaiting your approval.</p>
        
        <div style="margin: 30px 0; text-align: center;">
          <a href="${quickApproveLink}" style="background-color: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; margin-right: 20px; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;">APPROVE NOW</a>
          <a href="${quickRejectLink}" style="background-color: #f44336; color: white; padding: 15px 30px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;">REJECT</a>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Basic Information</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Name:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Registration Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.registrationNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>NGO Registration Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.NGOregistrationNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Type:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.type}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Established Year:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.establishedYear}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Email:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.contactDetails.email}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Phone:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.contactDetails.phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Website:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.contactDetails.website || 'Not provided'}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Categories:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.categories.join(', ')}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Registered On:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formattedDate}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Address</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Street:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.address.street}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>City:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.address.city}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>State:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.address.state}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Country:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.address.country}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Postal Code:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.address.postalCode}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Legal Information</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>PAN Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.panNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>12A Registration Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.twelveARegNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>80G Registration Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.eightyGRegNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>FCRA Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.fcraNumber || 'Not provided'}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>GSTIN:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.gstin || 'Not provided'}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Bank Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Bank Name:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.bankDetails.bankName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Account Number:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.bankDetails.accountNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>IFSC Code:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.bankDetails.ifscCode}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Branch Address:</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #ddd;">${ngoDetails.bankDetails.branchAddress}</td>
            </tr>
          </table>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Description</h2>
          <p style="margin-top: 0;">${ngoDetails.shortdescription}</p>
          
          <h3 style="color: #333;">Detailed Description</h3>
          <p>${ngoDetails.description}</p>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Board Members</h2>
          ${ngoDetails.boardMembers.map((member, index) => `
            <div style="margin-bottom: ${index < ngoDetails.boardMembers.length - 1 ? '15px' : '0'}; padding-bottom: ${index < ngoDetails.boardMembers.length - 1 ? '15px' : '0'}; ${index < ngoDetails.boardMembers.length - 1 ? 'border-bottom: 1px solid #ddd;' : ''}">
              <h3 style="margin-bottom: 5px; color: #333;">${member.name} (${member.designation})</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 5px; width: 150px;"><strong>Contact:</strong></td>
                  <td style="padding: 5px;">${member.contactNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 5px;"><strong>PAN:</strong></td>
                  <td style="padding: 5px;">${member.panNumber}</td>
                </tr>
                <tr>
                  <td style="padding: 5px;"><strong>Aadhaar:</strong></td>
                  <td style="padding: 5px;">${member.aadhaarNumber}</td>
                </tr>
              </table>
            </div>
          `).join('')}
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Documents</h2>
          <p>Document verification required. Please check the admin dashboard to view the uploaded documents.</p>
        </div>
        
        <div style="margin: 30px 0; text-align: center;">
          <a href="${quickApproveLink}" style="background-color: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; margin-right: 20px; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;">APPROVE NOW</a>
          <a href="${quickRejectLink}" style="background-color: #f44336; color: white; padding: 15px 30px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px; display: inline-block;">REJECT</a>
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e6e6e6; color: #666; font-size: 12px; text-align: center;">
          <p>This is an automated message from the NGO Saathi platform.</p>
          <p>Simply click the APPROVE or REJECT button above to process this NGO registration.</p>
          <p>No login required.</p>
        </div>
      </div>
    `;
    
    // Configure email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: adminEmail,
      subject: `New NGO Registration: ${ngoDetails.name} [${ngoDetails.registrationNumber}]`,
      html: emailContent
    };
    
    // Send the email
    await transporter.sendMail(mailOptions);
    console.log(`Approval email sent to admin for NGO: ${ngoDetails.registrationNumber}`);
  } catch (error) {
    console.error('Error sending admin approval email:', error);
  }
};

// Verify NGO email
export const verifyNGO = async (req, res) => {
  const { token } = req.params;

  try {
    const ngoAuth = await NGOAuth.findOne({ verificationToken: token });
    
    if (!ngoAuth) {
      return res.status(400).json({ message: 'Invalid or expired verification token.' });
    }

    ngoAuth.isVerified = true;
    ngoAuth.verificationToken = undefined;
    await ngoAuth.save();

    res.status(200).json({ 
      message: 'Email verified successfully. Your account is now pending approval by our admin team.' 
    });
  } catch (error) {
    console.error('Error verifying NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login NGO
export const loginNGO = async (req, res) => {
  const { email, password } = req.body;

  try {
    console.log(`Login attempt with identifier: ${email}`);
    
    // Find the NGO by email or registration number
    const ngoAuth = await NGOAuth.findOne({ 
      $or: [
        { email },
        { registrationNumber: email } // Using the email field to also accept registration number
      ]
    });
    
    if (!ngoAuth) {
      console.log(`No NGO found with identifier: ${email}`);
      return res.status(401).json({ message: 'Invalid email/registration number or password.' });
    }

    // Check password
    const isMatch = await ngoAuth.comparePassword(password);
    if (!isMatch) {
      console.log(`Invalid password for identifier: ${email}`);
      return res.status(401).json({ message: 'Invalid email/registration number or password.' });
    }

    // Check if NGO is approved
    if (ngoAuth.approvalStatus === 'pending') {
      console.log(`Login attempt for pending approval NGO: ${ngoAuth.email}`);
      return res.status(403).json({ 
        message: 'Your account is pending admin approval. You will receive an email once approved.',
        status: 'pending'
      });
    }
    
    // Check if NGO is rejected
    if (ngoAuth.approvalStatus === 'rejected') {
      console.log(`Login attempt for rejected NGO: ${ngoAuth.email}`);
      return res.status(403).json({ 
        message: 'Your registration has been rejected. Please contact support for more information.',
        status: 'rejected'
      });
    }

    // Get NGO details
    let ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });
    
    // If NGO details don't exist, create a basic record
    if (!ngoDetails) {
      console.log(`No NGO details found for registration number: ${ngoAuth.registrationNumber}. Creating basic record.`);
      ngoDetails = new NGODetails({
        name: ngoAuth.name,
        registrationNumber: ngoAuth.registrationNumber,
        establishedYear: new Date().getFullYear(),
        contactDetails: {
          email: ngoAuth.email,
          phone: "Not provided",
        },
        address: {
          street: "Not provided",
          city: "Not provided",
          state: "Not provided",
          country: "Not provided",
          postalCode: "Not provided"
        },
        categories: ["Others"],
        shortdescriptoin: "NGO details not provided",
        description: "NGO details not provided",
        activeStatus: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        donation_card: {
          Image_URL: "https://via.placeholder.com/300",
          NGO_Name: ngoAuth.name,
          Description: "NGO details not provided",
          Category: "General",
          Target_Amount: 0,
          Raised_Amount: 0,
          Donation_Link: "https://example.com/donate",
          Contact: {
            Email: ngoAuth.email,
            Phone: "Not provided"
          },
          Created_At: new Date()
        }
      });
      await ngoDetails.save();
    }

    // Ensure NGO details are active
    if (!ngoDetails.activeStatus) {
      ngoDetails.activeStatus = true;
      await ngoDetails.save();
      console.log(`Activated NGO details for: ${email}`);
    }

    // Generate token and send response
    const token = generateToken(ngoAuth._id);
    console.log(`Login successful for: ${email}`);
    
    res.status(200).json({
      _id: ngoAuth._id,
      name: ngoAuth.name,
      email: ngoAuth.email,
      registrationNumber: ngoAuth.registrationNumber,
      token,
      ngoDetails: {
        name: ngoDetails.name,
        registrationNumber: ngoDetails.registrationNumber,
        categories: ngoDetails.categories,
        address: ngoDetails.address,
        contactDetails: ngoDetails.contactDetails,
      }
    });
  } catch (error) {
    console.error('Error logging in NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const ngoAuth = await NGOAuth.findOne({ email });
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'No account with that email address exists.' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    
    ngoAuth.resetPasswordToken = resetToken;
    ngoAuth.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    
    await ngoAuth.save();

    // Send reset email
    const resetUrl = `${process.env.FRONTEND_URL}/ngo/reset-password/${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'NGO Saathi - Password Reset',
      html: `
        <h1>Password Reset Request</h1>
        <p>You are receiving this because you (or someone else) have requested the reset of the password for your account.</p>
        <p>Please click on the following link to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
        <p>This link will expire in 1 hour.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Password reset email sent.' });
  } catch (error) {
    console.error('Error in forgot password:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const ngoAuth = await NGOAuth.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!ngoAuth) {
      return res.status(400).json({ message: 'Password reset token is invalid or has expired.' });
    }

    ngoAuth.password = password;
    ngoAuth.resetPasswordToken = undefined;
    ngoAuth.resetPasswordExpires = undefined;
    
    await ngoAuth.save();

    res.status(200).json({ message: 'Password has been reset successfully.' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get NGO Profile
export const getNGOProfile = async (req, res) => {
  try {
    const ngoAuth = await NGOAuth.findById(req.ngo.id).select('-password');
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }

    // Get NGO details
    const ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });

    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }

    res.status(200).json({
      auth: ngoAuth,
      details: ngoDetails
    });
  } catch (error) {
    console.error('Error getting NGO profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Approve NGO
export const approveNGO = async (req, res) => {
  const { ngoId } = req.params;
  
  try {
    const ngoAuth = await NGOAuth.findById(ngoId);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }
    
    // Skip if already approved
    if (ngoAuth.approvalStatus === 'approved' && ngoAuth.isApproved) {
      return res.status(200).json({ message: 'NGO was already approved.' });
    }
    
    ngoAuth.approvalStatus = 'approved';
    ngoAuth.isApproved = true;
    await ngoAuth.save();
    
    // Update NGO details to set active status
    const ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });
    
    if (!ngoDetails) {
      return res.status(404).json({ message: 'NGO details not found.' });
    }
    
    ngoDetails.activeStatus = true;
    ngoDetails.updatedAt = new Date();
    await ngoDetails.save();
    
    // Send approval email to NGO
    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
    const loginLink = `${frontendURL}/login`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: ngoAuth.email,
      subject: 'NGO Saathi - Registration Approved',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e6e6e6; border-radius: 5px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #4CAF50;">Registration Approved!</h1>
          </div>
          
          <p>Dear ${ngoAuth.name},</p>
          
          <p>We are pleased to inform you that your NGO registration has been approved. Your NGO is now listed on our platform and you can access all features.</p>
          
          <div style="margin: 30px 0; padding: 15px; background-color: #f9f9f9; border-left: 4px solid #4CAF50; border-radius: 4px;">
            <p style="margin: 0;"><strong>Registration Number:</strong> ${ngoAuth.registrationNumber}</p>
            <p style="margin: 10px 0 0;"><strong>Email:</strong> ${ngoAuth.email}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginLink}" style="background-color: #4CAF50; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">Login to Your Account</a>
          </div>
          
          <p>Here's what you can do now:</p>
          <ul>
            <li>Complete your NGO profile</li>
            <li>Add events and resources</li>
            <li>Connect with potential donors</li>
            <li>Build your network with other NGOs</li>
          </ul>
          
          <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          
          <p>Thank you for joining NGO Saathi!</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e6e6e6; color: #666; font-size: 12px;">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      `,
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Approval notification sent to NGO: ${ngoAuth.email}`);
    
    res.status(200).json({ message: 'NGO approved successfully and notification email sent.' });
  } catch (error) {
    console.error('Error approving NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Reject NGO
export const rejectNGO = async (req, res) => {
  const { ngoId } = req.params;
  const { reason } = req.body;
  
  try {
    const ngoAuth = await NGOAuth.findById(ngoId);
    
    if (!ngoAuth) {
      return res.status(404).json({ message: 'NGO not found.' });
    }
    
    // Skip if already rejected
    if (ngoAuth.approvalStatus === 'rejected') {
      return res.status(200).json({ message: 'NGO was already rejected.' });
    }
    
    ngoAuth.approvalStatus = 'rejected';
    ngoAuth.isApproved = false;
    await ngoAuth.save();
    
    // Update NGO details to set inactive status
    const ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });
    
    if (ngoDetails) {
      ngoDetails.activeStatus = false;
      ngoDetails.updatedAt = new Date();
      await ngoDetails.save();
    }
    
    // Send rejection email to NGO with detailed reason
    const formattedReason = reason || 'Your application did not meet our current requirements.';
    const supportEmail = process.env.SUPPORT_EMAIL || process.env.EMAIL_USER || 'support@ngosaathi.org';
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: ngoAuth.email,
      subject: 'NGO Saathi - Registration Status Update',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e6e6e6; border-radius: 5px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #f44336;">Registration Update</h1>
          </div>
          
          <p>Dear ${ngoAuth.name},</p>
          
          <p>Thank you for your interest in joining the NGO Saathi platform. After careful review of your application, we regret to inform you that we are unable to approve your registration at this time.</p>
          
          <div style="margin: 30px 0; padding: 15px; background-color: #f9f9f9; border-left: 4px solid #f44336; border-radius: 4px;">
            <p style="margin: 0;"><strong>Reason:</strong> ${formattedReason}</p>
          </div>
          
          <p>If you believe there has been an error or if you would like to provide additional information to support your application, please contact our support team at <a href="mailto:${supportEmail}">${supportEmail}</a>.</p>
          
          <p>You are welcome to apply again in the future with updated information and documentation.</p>
          
          <p>We appreciate your understanding and wish you the best in your endeavors.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e6e6e6; color: #666; font-size: 12px;">
            <p>This is an automated message. For inquiries, please contact ${supportEmail}</p>
          </div>
        </div>
      `,
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Rejection notification sent to NGO: ${ngoAuth.email}`);
    
    res.status(200).json({ message: 'NGO rejected successfully and notification email sent.' });
  } catch (error) {
    console.error('Error rejecting NGO:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Get Pending NGOs
export const getPendingNGOs = async (req, res) => {
  try {
    const pendingNGOs = await NGOAuth.find({ 
      approvalStatus: 'pending',
      isVerified: true
    }).select('-password');
    
    // Enhance with NGO details
    const enhancedNGOs = await Promise.all(
      pendingNGOs.map(async (ngo) => {
        const ngoDetails = await NGODetails.findOne({ registrationNumber: ngo.registrationNumber });
        return {
          ...ngo.toObject(),
          details: ngoDetails ? ngoDetails.toObject() : null
        };
      })
    );
    
    res.status(200).json(enhancedNGOs);
  } catch (error) {
    console.error('Error getting pending NGOs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Get Approved NGOs
export const getApprovedNGOs = async (req, res) => {
  try {
    const approvedNGOs = await NGOAuth.find({ 
      approvalStatus: 'approved',
      isApproved: true
    }).select('-password');
    
    // Enhance with NGO details
    const enhancedNGOs = await Promise.all(
      approvedNGOs.map(async (ngo) => {
        const ngoDetails = await NGODetails.findOne({ registrationNumber: ngo.registrationNumber });
        return {
          ...ngo.toObject(),
          details: ngoDetails ? ngoDetails.toObject() : null
        };
      })
    );
    
    res.status(200).json(enhancedNGOs);
  } catch (error) {
    console.error('Error getting approved NGOs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Get Rejected NGOs
export const getRejectedNGOs = async (req, res) => {
  try {
    const rejectedNGOs = await NGOAuth.find({ 
      approvalStatus: 'rejected',
      isApproved: false
    }).select('-password');
    
    // Enhance with NGO details
    const enhancedNGOs = await Promise.all(
      rejectedNGOs.map(async (ngo) => {
        const ngoDetails = await NGODetails.findOne({ registrationNumber: ngo.registrationNumber });
        return {
          ...ngo.toObject(),
          details: ngoDetails ? ngoDetails.toObject() : null
        };
      })
    );
    
    res.status(200).json(enhancedNGOs);
  } catch (error) {
    console.error('Error getting rejected NGOs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Check if any NGOs exist in the database
export const checkNGOsExist = async (req, res) => {
  try {
    // Check both collections
    const authCount = await NGOAuth.countDocuments();
    const detailsCount = await NGODetails.countDocuments();
    
    console.log(`NGO Auth count: ${authCount}, NGO Details count: ${detailsCount}`);
    
    res.status(200).json({
      authCount,
      detailsCount,
      totalCount: authCount + detailsCount
    });
  } catch (error) {
    console.error('Error checking NGOs exist:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DANGER: Clear all NGOs from the database (for testing only)
export const clearAllNGOs = async (req, res) => {
  try {
    // Only allow this in development environment
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ message: 'This operation is not allowed in production' });
    }
    
    // Delete all NGOs from both collections
    const authResult = await NGOAuth.deleteMany({});
    const detailsResult = await NGODetails.deleteMany({});
    
    console.log(`Deleted ${authResult.deletedCount} NGO auth records and ${detailsResult.deletedCount} NGO details records`);
    
    res.status(200).json({
      message: 'All NGO records cleared successfully',
      authDeleted: authResult.deletedCount,
      detailsDeleted: detailsResult.deletedCount
    });
  } catch (error) {
    console.error('Error clearing NGOs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Quick Approve NGO (from email link)
export const quickApproveNGO = async (req, res) => {
  const { ngoId, token } = req.params;
  
  try {
    // Verify token matches our quick action token
    const validToken = process.env.ADMIN_QUICK_ACTION_TOKEN || process.env.JWT_SECRET || 'ngo-saathi-secret';
    
    if (token !== validToken) {
      return res.status(401).send(`
        <html>
          <head>
            <title>NGO Saathi - Unauthorized</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              .error { color: #f44336; }
              h1 { color: #333; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1 class="error">Unauthorized Access</h1>
              <p>The token provided is invalid or has expired.</p>
              <p>Please log in to the admin dashboard to manage NGO approvals.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Find the NGO
    const ngoAuth = await NGOAuth.findById(ngoId);
    
    if (!ngoAuth) {
      return res.status(404).send(`
        <html>
          <head>
            <title>NGO Saathi - Not Found</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              .error { color: #f44336; }
              h1 { color: #333; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1 class="error">NGO Not Found</h1>
              <p>The NGO you are trying to approve could not be found.</p>
              <p>It may have been already processed or removed from the system.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Skip if already approved
    if (ngoAuth.approvalStatus === 'approved' && ngoAuth.isApproved) {
      return res.status(200).send(`
        <html>
          <head>
            <title>NGO Saathi - Already Approved</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              .success { color: #4CAF50; }
              h1 { color: #333; }
              p { margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>NGO Already Approved</h1>
              <p class="success">The NGO "${ngoAuth.name}" was already approved.</p>
              <p>No further action is needed.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Update NGO status
    ngoAuth.approvalStatus = 'approved';
    ngoAuth.isApproved = true;
    await ngoAuth.save();
    
    // Update NGO details to set active status
    const ngoDetails = await NGODetails.findOne({ registrationNumber: ngoAuth.registrationNumber });
    
    if (ngoDetails) {
      ngoDetails.activeStatus = true;
      ngoDetails.updatedAt = new Date();
      await ngoDetails.save();
    }
    
    // Send approval email to NGO
    const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
    const loginLink = `${frontendURL}/login`;
    
    // Create approval email HTML content
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e6e6e6; border-radius: 5px;">
        <h1 style="color: #4CAF50; text-align: center;">Registration Approved!</h1>
        
        <p>Dear ${ngoAuth.name},</p>
        
        <p>We are pleased to inform you that your NGO registration has been approved. You can now log in to your account and start using all the features of the NGO Saathi platform.</p>
        
        <div style="margin: 30px 0; text-align: center;">
          <a href="${loginLink}" style="background-color: #4285F4; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">LOGIN TO YOUR ACCOUNT</a>
        </div>
        
        <p>Your NGO Registration Number: <strong>${ngoAuth.registrationNumber}</strong></p>
        <p>Please use this number for all future correspondence.</p>
        
        <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
        
        <p>Best regards,<br>NGO Saathi Team</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e6e6e6; color: #666; font-size: 12px; text-align: center;">
          <p>This is an automated message from the NGO Saathi platform.</p>
        </div>
      </div>
    `;
    
    // Send email to NGO
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: ngoAuth.email,
      subject: `Your NGO Registration is Approved - ${ngoAuth.name}`,
      html: emailContent
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Approval notification sent to NGO: ${ngoAuth.email}`);
    
    // Return success HTML page
    res.status(200).send(`
      <html>
        <head>
          <title>NGO Saathi - Approval Success</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .container { max-width: 600px; margin: 0 auto; }
            .success { color: #4CAF50; }
            h1 { color: #333; }
            p { margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>NGO Successfully Approved</h1>
            <p class="success">The NGO "${ngoAuth.name}" has been approved successfully.</p>
            <p>An email notification has been sent to the NGO.</p>
            <p><strong>Registration Number:</strong> ${ngoAuth.registrationNumber}</p>
            <p><strong>Email:</strong> ${ngoAuth.email}</p>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error in quick approve NGO:', error);
    res.status(500).send(`
      <html>
        <head>
          <title>NGO Saathi - Error</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { color: #f44336; }
            h1 { color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1 class="error">Error Approving NGO</h1>
            <p>An error occurred while trying to approve the NGO.</p>
            <p>Error details: ${error.message}</p>
            <p>Please try again or log in to the admin dashboard to manage approvals.</p>
          </div>
        </body>
      </html>
    `);
  }
};

// Admin: Quick Reject NGO (from email link)
export const quickRejectNGO = async (req, res) => {
  const { ngoId, token } = req.params;
  
  try {
    // Verify token matches our quick action token
    const validToken = process.env.ADMIN_QUICK_ACTION_TOKEN || process.env.JWT_SECRET || 'ngo-saathi-secret';
    
    if (token !== validToken) {
      return res.status(401).send(`
        <html>
          <head>
            <title>NGO Saathi - Unauthorized</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              .error { color: #f44336; }
              h1 { color: #333; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1 class="error">Unauthorized Access</h1>
              <p>The token provided is invalid or has expired.</p>
              <p>Please log in to the admin dashboard to manage NGO approvals.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Find the NGO
    const ngoAuth = await NGOAuth.findById(ngoId);
    
    if (!ngoAuth) {
      return res.status(404).send(`
        <html>
          <head>
            <title>NGO Saathi - Not Found</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              .error { color: #f44336; }
              h1 { color: #333; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1 class="error">NGO Not Found</h1>
              <p>The NGO you are trying to reject could not be found.</p>
              <p>It may have been already processed or removed from the system.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Skip if already rejected
    if (ngoAuth.approvalStatus === 'rejected') {
      return res.status(200).send(`
        <html>
          <head>
            <title>NGO Saathi - Already Rejected</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
              .container { max-width: 600px; margin: 0 auto; }
              h1 { color: #333; }
              p { margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>NGO Already Rejected</h1>
              <p>The NGO "${ngoAuth.name}" was already rejected.</p>
              <p>No further action is needed.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Update NGO status
    ngoAuth.approvalStatus = 'rejected';
    ngoAuth.isApproved = false;
    ngoAuth.rejectionReason = 'Rejected via quick action link';
    await ngoAuth.save();
    
    // Create rejection email HTML content
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e6e6e6; border-radius: 5px;">
        <h1 style="color: #f44336; text-align: center;">Registration Not Approved</h1>
        
        <p>Dear ${ngoAuth.name},</p>
        
        <p>We regret to inform you that your NGO registration has been rejected.</p>
        
        <p><strong>Reason:</strong> Your application did not meet our current requirements.</p>
        
        <p>If you believe this is an error or would like to provide additional information, please reply to this email or contact our support team.</p>
        
        <p>Best regards,<br>NGO Saathi Team</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e6e6e6; color: #666; font-size: 12px; text-align: center;">
          <p>This is an automated message from the NGO Saathi platform.</p>
        </div>
      </div>
    `;
    
    // Send email to NGO
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: ngoAuth.email,
      subject: `Your NGO Registration Status - ${ngoAuth.name}`,
      html: emailContent
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Rejection notification sent to NGO: ${ngoAuth.email}`);
    
    // Return success HTML page
    res.status(200).send(`
      <html>
        <head>
          <title>NGO Saathi - Rejection Success</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .container { max-width: 600px; margin: 0 auto; }
            .rejected { color: #f44336; }
            h1 { color: #333; }
            p { margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>NGO Successfully Rejected</h1>
            <p class="rejected">The NGO "${ngoAuth.name}" has been rejected successfully.</p>
            <p>An email notification has been sent to the NGO.</p>
            <p><strong>Registration Number:</strong> ${ngoAuth.registrationNumber}</p>
            <p><strong>Email:</strong> ${ngoAuth.email}</p>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error in quick reject NGO:', error);
    res.status(500).send(`
      <html>
        <head>
          <title>NGO Saathi - Error</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { color: #f44336; }
            h1 { color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1 class="error">Error Rejecting NGO</h1>
            <p>An error occurred while trying to reject the NGO.</p>
            <p>Error details: ${error.message}</p>
            <p>Please try again or log in to the admin dashboard to manage approvals.</p>
          </div>
        </body>
      </html>
    `);
  }
}; 