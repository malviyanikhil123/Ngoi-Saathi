import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Box, 
  Button, 
  Container, 
  TextField, 
  Typography, 
  Paper, 
  Grid, 
  Divider, 
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  Stepper,
  Step,
  StepLabel,
  alpha,
  useTheme,
  Tooltip,
  IconButton,
  InputAdornment,
  LinearProgress,
  Fade,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Card,
  CardContent
} from '@mui/material';
import {
  Business as BusinessIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Image as ImageIcon,
  Category as CategoryIcon,
  Description as DescriptionIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
  LocationOn as LocationIcon,
  AccountBalance as AccountBalanceIcon,
  People as PeopleIcon,
  Upload as UploadIcon,
  Help as HelpIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  Work as WorkIcon,
  Badge as BadgeIcon,
  Add as AddIcon,
  CalendarToday as CalendarTodayIcon,
  WarningAmber as WarningAmberIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  ErrorOutline as ErrorOutlineIcon,
  Info as InfoIcon
} from '@mui/icons-material';

const CATEGORIES = [
  'Education',
  'Healthcare',
  'Environment',
  'Animal Welfare',
  'Women Empowerment',
  'Child Welfare',
  'Others'
];

const NGO_TYPES = ['Trust', 'Society', 'Section 8 Company'];

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// Validation Regex Patterns
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const TWELVE_A_REGEX = /^[A-Z0-9]{5,10}[\/]?[A-Z0-9]{2,8}$/;
const EIGHTY_G_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z][1][Z][2]$/;
const FCRA_REGEX = /^\d{5}$/;
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z][Z][0-9A-Z]$/;
const SOCIETY_REGEX = /^\d{6,12}\/\d{4}$/;
const TRUST_REGEX = /^TRUST\/\d{6,20}\/\d{4}$/;
const SECTION_8_REGEX = /^[U][0-9]{5}[A-Z]{2}\d{4}NPL\d{6}$/;
const NGO_DARPAN_REGEX = /^[A-Z]{2}\d{6}$/;
const AADHAAR_REGEX = /^\d{12}$/;

const Register = () => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  
  const steps = [
    'Basic Information', 
    'Organization Details', 
    'Contact Information', 
    'Legal & Compliance', 
    'Bank Details', 
    'Board Members', 
    'Documents'
  ];
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    type: '',
    NGOregistrationNumber: '',
    establishedYear: '',
    categories: [],
    shortdescription: '',
    description: '',
    phone: '',
    website: '',
    street: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    panNumber: '',
    twelveARegNumber: '',
    eightyGRegNumber: '',
    fcraNumber: '',
    gstin: '',
    accountNumber: '',
    bankName: '',
    ifscCode: '',
    branchAddress: '',
    fcraAccountNumber: '',
    fcraBankName: '',
    fcraIfscCode: '',
    fcraBranchAddress: '',
    boardMembers: [{ name: '', designation: '', aadhaarNumber: '', panNumber: '', contactNumber: '' }],
    registrationCertificate: null,
    panCard: null,
    twelveACertificate: null,
    eightyGCertificate: null,
    bankStatement: null,
    moaAoa: null,
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [openSuccessDialog, setOpenSuccessDialog] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState({
    status: '',
    message: '',
    registrationNumber: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData({ ...formData, [name]: files[0] });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleCategoriesChange = (event) => {
    const { target: { value } } = event;
    setFormData({
      ...formData,
      categories: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handleBoardMemberChange = (index, field, value) => {
    const updatedBoardMembers = [...formData.boardMembers];
    updatedBoardMembers[index][field] = value.trim();
    setFormData({ ...formData, boardMembers: updatedBoardMembers });
    const errorKey = `boardMembers[${index}].${field}`;
    if (errors[errorKey]) setErrors({ ...errors, [errorKey]: '' });
  };

  const addBoardMember = () => {
    setFormData({
      ...formData,
      boardMembers: [...formData.boardMembers, { name: '', designation: '', aadhaarNumber: '', panNumber: '', contactNumber: '' }],
    });
  };

  const validateBasicInfo = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateOrgDetails = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = 'NGO type is required';
    if (!formData.NGOregistrationNumber) newErrors.NGOregistrationNumber = 'NGO registration number is required';
    else {
      switch (formData.type) {
        case 'Society':
          if (!SOCIETY_REGEX.test(formData.NGOregistrationNumber)) 
            newErrors.NGOregistrationNumber = 'Invalid Society Registration format (e.g., 123456/2024)';
          break;
        case 'Trust':
          if (!TRUST_REGEX.test(formData.NGOregistrationNumber)) 
            newErrors.NGOregistrationNumber = 'Invalid Trust Registration format (e.g., TRUST/123456/2024)';
          break;
        case 'Section 8 Company':
          if (!SECTION_8_REGEX.test(formData.NGOregistrationNumber)) 
            newErrors.NGOregistrationNumber = 'Invalid Section 8 Registration format (e.g., U12345DL2024NPL123456)';
          break;
        default:
          if (!NGO_DARPAN_REGEX.test(formData.NGOregistrationNumber)) 
            newErrors.NGOregistrationNumber = 'Invalid NGO Darpan format (e.g., DL123456)';
      }
    }
    if (!formData.establishedYear) newErrors.establishedYear = 'Established year is required';
    else if (isNaN(formData.establishedYear) || parseInt(formData.establishedYear) < 1800 || parseInt(formData.establishedYear) > new Date().getFullYear()) 
      newErrors.establishedYear = 'Please enter a valid year';
    if (!formData.categories.length) newErrors.categories = 'At least one category is required';
    if (!formData.shortdescription) newErrors.shortdescription = 'Short description is required';
    else if (formData.shortdescription.length > 100) newErrors.shortdescription = 'Short description must be under 100 characters';
    if (!formData.description) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateContactInfo = () => {
    const newErrors = {};
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Phone number must be 10 digits';
    if (!formData.street) newErrors.street = 'Street is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.postalCode) newErrors.postalCode = 'Postal code is required';
    else if (!/^\d{6}$/.test(formData.postalCode)) newErrors.postalCode = 'Postal code must be 6 digits';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateLegalCompliance = () => {
    const newErrors = {};
    if (!formData.panNumber) {
      newErrors.panNumber = 'PAN number is required';
    } else if (!PAN_REGEX.test(formData.panNumber)) {
      newErrors.panNumber = 'Invalid PAN number format (e.g., AAATU1234F)';
    }
    
    if (!formData.twelveARegNumber) {
      newErrors.twelveARegNumber = '12A registration number is required';
    } else if (!TWELVE_A_REGEX.test(formData.twelveARegNumber)) {
      newErrors.twelveARegNumber = 'Please enter a valid 12A registration number in the format used by Income Tax department (e.g., AAATU1234F/12A)';
    }
    
    if (!formData.eightyGRegNumber) {
      newErrors.eightyGRegNumber = '80G registration number is required';
    } else if (!EIGHTY_G_REGEX.test(formData.eightyGRegNumber)) {
      newErrors.eightyGRegNumber = 'Invalid 80G registration number format (e.g., AAATU1234F1Z2)';
    }

    if (formData.fcraNumber && !FCRA_REGEX.test(formData.fcraNumber)) {
      newErrors.fcraNumber = 'Invalid FCRA number format (e.g., 12345)';
    }

    if (formData.gstin && !GSTIN_REGEX.test(formData.gstin)) {
      newErrors.gstin = 'Invalid GSTIN format (e.g., 22AAAAA1234A1Z5)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateBankDetails = () => {
    const newErrors = {};
    if (!formData.accountNumber) newErrors.accountNumber = 'Account number is required';
    if (!formData.bankName) newErrors.bankName = 'Bank name is required';
    if (!formData.ifscCode) newErrors.ifscCode = 'IFSC code is required';
    else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
      newErrors.ifscCode = 'Invalid IFSC code format (e.g., SBIN0123456)';
    }
    if (!formData.branchAddress) newErrors.branchAddress = 'Branch address is required';
    
    // Optional FCRA bank details validation
    if (formData.fcraIfscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.fcraIfscCode)) {
      newErrors.fcraIfscCode = 'Invalid FCRA IFSC code format (e.g., SBIN0123456)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateBoardMembers = () => {
    const newErrors = {};
    if (formData.boardMembers.length < 3) {
      newErrors.boardMembers = 'At least 3 board members are required';
    }
    
    formData.boardMembers.forEach((member, index) => {
      if (!member.name) {
        newErrors[`boardMembers[${index}].name`] = 'Name is required';
      }
      if (!member.designation) {
        newErrors[`boardMembers[${index}].designation`] = 'Designation is required';
      }
      
      if (!member.aadhaarNumber) {
        newErrors[`boardMembers[${index}].aadhaarNumber`] = 'Aadhaar number is required';
      } else if (!AADHAAR_REGEX.test(member.aadhaarNumber)) {
        newErrors[`boardMembers[${index}].aadhaarNumber`] = 'Invalid Aadhaar number format (12 digits)';
      }

      if (!member.panNumber) {
        newErrors[`boardMembers[${index}].panNumber`] = 'PAN number is required';
      } else if (!PAN_REGEX.test(member.panNumber)) {
        newErrors[`boardMembers[${index}].panNumber`] = 'Invalid PAN number format (e.g., AAATU1234F)';
      }

      if (!member.contactNumber) {
        newErrors[`boardMembers[${index}].contactNumber`] = 'Contact number is required';
      } else if (!/^\d{10}$/.test(member.contactNumber)) {
        newErrors[`boardMembers[${index}].contactNumber`] = 'Contact number must be 10 digits';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDocuments = () => {
    const newErrors = {};
    if (!formData.registrationCertificate) newErrors.registrationCertificate = 'Registration certificate is required';
    if (!formData.panCard) newErrors.panCard = 'PAN card is required';
    if (!formData.twelveACertificate) newErrors.twelveACertificate = '12A certificate is required';
    if (!formData.eightyGCertificate) newErrors.eightyGCertificate = '80G certificate is required';
    if (!formData.bankStatement) newErrors.bankStatement = 'Bank statement is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    let isValid = true;
    let newErrors = {};

    switch (activeStep) {
      case 0: // Basic Information
        if (!formData.name) newErrors.name = 'Name is required';
        if (!formData.email) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
        if (!formData.password) newErrors.password = 'Password is required';
        else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm password is required';
        else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        break;

      case 1: // Organization Details
        if (!formData.type) newErrors.type = 'NGO type is required';
        if (!formData.NGOregistrationNumber) newErrors.NGOregistrationNumber = 'NGO registration number is required';
        else {
          switch (formData.type) {
            case 'Society':
              if (!SOCIETY_REGEX.test(formData.NGOregistrationNumber)) 
                newErrors.NGOregistrationNumber = 'Invalid Society Registration format (e.g., 123456/2024)';
              break;
            case 'Trust':
              if (!TRUST_REGEX.test(formData.NGOregistrationNumber)) 
                newErrors.NGOregistrationNumber = 'Invalid Trust Registration format (e.g., TRUST/123456/2024)';
              break;
            case 'Section 8 Company':
              if (!SECTION_8_REGEX.test(formData.NGOregistrationNumber)) 
                newErrors.NGOregistrationNumber = 'Invalid Section 8 Registration format (e.g., U12345DL2024NPL123456)';
              break;
            default:
              if (!NGO_DARPAN_REGEX.test(formData.NGOregistrationNumber)) 
                newErrors.NGOregistrationNumber = 'Invalid NGO Darpan format (e.g., DL123456)';
          }
        }
        if (!formData.establishedYear) newErrors.establishedYear = 'Established year is required';
        else if (isNaN(formData.establishedYear) || parseInt(formData.establishedYear) < 1800 || parseInt(formData.establishedYear) > new Date().getFullYear()) 
          newErrors.establishedYear = 'Please enter a valid year';
        if (!formData.categories.length) newErrors.categories = 'At least one category is required';
        if (!formData.shortdescription) newErrors.shortdescription = 'Short description is required';
        else if (formData.shortdescription.length > 100) newErrors.shortdescription = 'Short description must be under 100 characters';
        if (!formData.description) newErrors.description = 'Description is required';
        break;

      case 2: // Contact Information
        if (!formData.phone) newErrors.phone = 'Phone number is required';
        else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Phone number must be 10 digits';
        if (!formData.street) newErrors.street = 'Street is required';
        if (!formData.city) newErrors.city = 'City is required';
        if (!formData.state) newErrors.state = 'State is required';
        if (!formData.country) newErrors.country = 'Country is required';
        if (!formData.postalCode) newErrors.postalCode = 'Postal code is required';
        else if (!/^\d{6}$/.test(formData.postalCode)) newErrors.postalCode = 'Postal code must be 6 digits';
        break;

      case 3: // Legal & Compliance
        if (!formData.panNumber) newErrors.panNumber = 'PAN number is required';
        else if (!PAN_REGEX.test(formData.panNumber)) 
          newErrors.panNumber = 'Invalid PAN number format (e.g., AAATU1234F)';
          
        if (!formData.twelveARegNumber) newErrors.twelveARegNumber = '12A registration number is required';
        else if (!TWELVE_A_REGEX.test(formData.twelveARegNumber))
          newErrors.twelveARegNumber = 'Please enter a valid 12A registration number in the format used by Income Tax department (e.g., AAATU1234F/12A)';
          
        if (!formData.eightyGRegNumber) newErrors.eightyGRegNumber = '80G registration number is required';
        else if (!EIGHTY_G_REGEX.test(formData.eightyGRegNumber))
          newErrors.eightyGRegNumber = 'Invalid 80G registration number format (e.g., AAATU1234F1Z2)';
          
        if (formData.fcraNumber && !FCRA_REGEX.test(formData.fcraNumber))
          newErrors.fcraNumber = 'Invalid FCRA number format (e.g., 12345)';
          
        if (formData.gstin && !GSTIN_REGEX.test(formData.gstin))
          newErrors.gstin = 'Invalid GSTIN format (e.g., 22AAAAA1234A1Z5)';
        break;

      case 4: // Bank Details
        if (!formData.accountNumber) newErrors.accountNumber = 'Account number is required';
        if (!formData.bankName) newErrors.bankName = 'Bank name is required';
        if (!formData.ifscCode) newErrors.ifscCode = 'IFSC code is required';
        else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode))
          newErrors.ifscCode = 'Invalid IFSC code format (e.g., SBIN0123456)';
        if (!formData.branchAddress) newErrors.branchAddress = 'Branch address is required';
        
        if (formData.fcraIfscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.fcraIfscCode))
          newErrors.fcraIfscCode = 'Invalid FCRA IFSC code format (e.g., SBIN0123456)';
        break;

      case 5: // Board Members
        if (formData.boardMembers.length < 3) newErrors.boardMembers = 'At least 3 board members are required';
        formData.boardMembers.forEach((member, index) => {
          if (!member.name) newErrors[`boardMembers[${index}].name`] = 'Name is required';
          if (!member.designation) newErrors[`boardMembers[${index}].designation`] = 'Designation is required';
          
          if (!member.aadhaarNumber) 
            newErrors[`boardMembers[${index}].aadhaarNumber`] = 'Aadhaar number is required';
          else if (!AADHAAR_REGEX.test(member.aadhaarNumber))
            newErrors[`boardMembers[${index}].aadhaarNumber`] = 'Invalid Aadhaar number format (12 digits)';
          
          if (!member.panNumber) 
            newErrors[`boardMembers[${index}].panNumber`] = 'PAN number is required';
          else if (!PAN_REGEX.test(member.panNumber))
            newErrors[`boardMembers[${index}].panNumber`] = 'Invalid PAN number format (e.g., AAATU1234F)';
          
          if (!member.contactNumber) 
            newErrors[`boardMembers[${index}].contactNumber`] = 'Contact number is required';
          else if (!/^\d{10}$/.test(member.contactNumber))
            newErrors[`boardMembers[${index}].contactNumber`] = 'Contact number must be 10 digits';
        });
        break;

      case 6: // Documents
        if (!formData.registrationCertificate) newErrors.registrationCertificate = 'Registration certificate is required';
        if (!formData.panCard) newErrors.panCard = 'PAN card is required';
        if (!formData.twelveACertificate) newErrors.twelveACertificate = '12A certificate is required';
        if (!formData.eightyGCertificate) newErrors.eightyGCertificate = '80G certificate is required';
        if (!formData.bankStatement) newErrors.bankStatement = 'Bank statement is required';
        break;
    }

    setErrors(newErrors);
    isValid = Object.keys(newErrors).length === 0;

    if (isValid) {
      if (activeStep === steps.length - 1) {
        handleSubmit();
      } else {
        setActiveStep((prevStep) => prevStep + 1);
        calculateProgress();
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    calculateProgress();
  };

  const calculateProgress = () => {
    const totalSteps = steps.length;
    const currentProgress = ((activeStep + 1) / totalSteps) * 100;
    setProgress(currentProgress);
    if (currentProgress === 100) {
      setCompleted(true);
    }
  };

  // Add a function to convert files to base64
  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Convert all files to base64 strings
      const registrationCertificateBase64 = await convertFileToBase64(formData.registrationCertificate);
      const panCardBase64 = await convertFileToBase64(formData.panCard);
      const twelveACertificateBase64 = await convertFileToBase64(formData.twelveACertificate);
      const eightyGCertificateBase64 = await convertFileToBase64(formData.eightyGCertificate);
      const bankStatementBase64 = await convertFileToBase64(formData.bankStatement);
      const moaAoaBase64 = await convertFileToBase64(formData.moaAoa);
      
      // Create the payload with base64 encoded documents
      const payload = {
        // Basic information
        name: formData.name,
        email: formData.email,
        password: formData.password,
        
        // Organization details
        type: formData.type,
        NGOregistrationNumber: formData.NGOregistrationNumber,
        establishedYear: parseInt(formData.establishedYear),
        categories: formData.categories,
        shortdescription: formData.shortdescription,
        description: formData.description,
        
        // Contact information
        contactDetails: {
          email: formData.email,
          phone: formData.phone,
          website: formData.website,
        },
        
        // Address
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          postalCode: formData.postalCode,
        },
        
        // Legal & Compliance
        panNumber: formData.panNumber,
        twelveARegNumber: formData.twelveARegNumber,
        eightyGRegNumber: formData.eightyGRegNumber,
        fcraNumber: formData.fcraNumber || undefined,
        gstin: formData.gstin || undefined,
        
        // Bank Details
        bankDetails: {
          accountNumber: formData.accountNumber,
          bankName: formData.bankName,
          ifscCode: formData.ifscCode,
          branchAddress: formData.branchAddress,
        },
        
        // FCRA Bank Details (if any provided)
        fcraBankDetails: {
          accountNumber: formData.fcraAccountNumber || '',
          bankName: formData.fcraBankName || '',
          ifscCode: formData.fcraIfscCode || '',
          branchAddress: formData.fcraBranchAddress || '',
        },
        
        // Board Members
        boardMembers: formData.boardMembers,
        
        // Documents as base64 strings
        documentsBase64: {
          registrationCertificate: registrationCertificateBase64,
          panCard: panCardBase64,
          twelveACertificate: twelveACertificateBase64,
          eightyGCertificate: eightyGCertificateBase64,
          bankStatement: bankStatementBase64,
          moaAoa: moaAoaBase64
        }
      };

      console.log('Registration payload created');

      // Make the API request with JSON payload instead of FormData
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/ngo-auth/register`, 
        payload, 
        {
          headers: { 
            'Content-Type': 'application/json',
          },
          // Increase timeout for large payloads
          timeout: 90000 // 90 seconds
        }
      );

      console.log('Registration response:', response.data);

      // Check if status is pending (new flow)
      if (response.data.status === 'pending') {
        // Show success message but don't navigate to dashboard
        toast.success(response.data.message || 'Registration successful! Your account is pending admin approval.');
        
        // Show registration success dialog or navigate to a pending page
        setOpenSuccessDialog(true);
        setRegistrationStatus({
          status: 'pending',
          message: response.data.message,
          registrationNumber: response.data.registrationNumber
        });
      } else if (response.data.token && response.data.ngo) {
        // Old flow with immediate login
        toast.success(response.data.message || 'Registration successful!');
        localStorage.setItem('ngoToken', response.data.token);
        localStorage.setItem('ngoInfo', JSON.stringify({
          id: response.data.ngo._id,
          name: response.data.ngo.name,
          email: response.data.ngo.email,
          registrationNumber: formData.NGOregistrationNumber,
        }));
        navigate('/dashboard');
      } else {
        // Generic success with navigation to home
        toast.success(response.data.message || 'Registration successful!');
        navigate('/');
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle different types of errors
      if (error.response) {
        // The server responded with a status code outside the 2xx range
        console.error('Server error data:', error.response.data);
        toast.error(error.response.data.message || 'Registration failed. Please check your form data.');
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received:', error.request);
        toast.error('No response from server. Please check your internet connection.');
      } else {
        // Something happened in setting up the request
        console.error('Error setting up request:', error.message);
        toast.error('Error submitting form. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0: // Basic Information
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="NGO Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  error={!!errors.name}
                  helperText={errors.name || ''}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BusinessIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email || ''}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={!!errors.password}
                  helperText={errors.password}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Fade>
        );
      case 1: // Organization Details
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Type</InputLabel>
                  <Select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    error={!!errors.type}
                    startAdornment={
                      <InputAdornment position="start">
                        <CategoryIcon color="primary" />
                      </InputAdornment>
                    }
                  >
                    {NGO_TYPES.map((type) => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                  {errors.type && (
                    <Typography color="error" variant="caption">{errors.type}</Typography>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="NGO Registration Number" 
                  name="NGOregistrationNumber" 
                  value={formData.NGOregistrationNumber} 
                  onChange={handleChange} 
                  error={!!errors.NGOregistrationNumber} 
                  helperText={errors.NGOregistrationNumber || 
                    (formData.type === 'Society' ? 'e.g., 123456/2024' : 
                    formData.type === 'Trust' ? 'e.g., TRUST/123456/2024' : 
                    formData.type === 'Section 8 Company' ? 'e.g., U12345DL2024NPL123456' : 'e.g., DL123456')} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth required label="Year Established" name="establishedYear" type="number" value={formData.establishedYear} onChange={handleChange} error={!!errors.establishedYear} helperText={errors.establishedYear} />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth required error={!!errors.categories}>
                  <InputLabel>Categories</InputLabel>
                  <Select 
                    multiple 
                    value={formData.categories} 
                    onChange={handleCategoriesChange} 
                    input={<OutlinedInput label="Categories" />} 
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => <Chip key={value} label={value} />)}
                      </Box>
                    )} 
                    MenuProps={MenuProps}
                  >
                    {CATEGORIES.map((category) => <MenuItem key={category} value={category}>{category}</MenuItem>)}
                  </Select>
                  {errors.categories && <Typography color="error" variant="caption">{errors.categories}</Typography>}
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth required label="Short Description (max 100 chars)" name="shortdescription" value={formData.shortdescription} onChange={handleChange} error={!!errors.shortdescription} helperText={errors.shortdescription} inputProps={{ maxLength: 100 }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth required label="Description" name="description" multiline rows={4} value={formData.description} onChange={handleChange} error={!!errors.description} helperText={errors.description} />
              </Grid>
            </Grid>
          </Fade>
        );
      case 2: // Contact Information
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Contact Information
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Please provide your contact information and address
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="Phone Number" 
                  name="phone" 
                  value={formData.phone} 
                  onChange={handleChange} 
                  error={!!errors.phone} 
                  helperText={errors.phone || 'Must be exactly 10 digits'} 
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="Website" 
                  name="website" 
                  value={formData.website} 
                  onChange={handleChange} 
                  error={!!errors.website} 
                  helperText={errors.website} 
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LanguageIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Address
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="Street" 
                  name="street" 
                  value={formData.street} 
                  onChange={handleChange} 
                  error={!!errors.street} 
                  helperText={errors.street} 
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  required 
                  label="City" 
                  name="city" 
                  value={formData.city} 
                  onChange={handleChange} 
                  error={!!errors.city} 
                  helperText={errors.city} 
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  required 
                  label="State" 
                  name="state" 
                  value={formData.state} 
                  onChange={handleChange} 
                  error={!!errors.state} 
                  helperText={errors.state} 
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  required 
                  label="Country" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleChange} 
                  error={!!errors.country} 
                  helperText={errors.country} 
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  required 
                  label="Postal Code" 
                  name="postalCode" 
                  value={formData.postalCode} 
                  onChange={handleChange} 
                  error={!!errors.postalCode} 
                  helperText={errors.postalCode || 'Must be exactly 6 digits'} 
                />
              </Grid>
            </Grid>
          </Fade>
        );
      case 3: // Legal & Compliance
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Legal & Compliance Information
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Please provide all required legal documentation and registration numbers
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="PAN Number" 
                  name="panNumber" 
                  value={formData.panNumber} 
                  onChange={handleChange} 
                  error={!!errors.panNumber} 
                  helperText={errors.panNumber || 'Format: AAATU1234F (5 letters, 4 digits, 1 letter)'} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="12A Registration Number" 
                  name="twelveARegNumber" 
                  value={formData.twelveARegNumber} 
                  onChange={handleChange} 
                  error={!!errors.twelveARegNumber} 
                  helperText={errors.twelveARegNumber || 'Enter your registration number in the format used by Income Tax department (e.g., AAATU1234F/12A)'} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="80G Registration Number" 
                  name="eightyGRegNumber" 
                  value={formData.eightyGRegNumber} 
                  onChange={handleChange} 
                  error={!!errors.eightyGRegNumber} 
                  helperText={errors.eightyGRegNumber || 'Format: AAATU1234F1Z2'} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="FCRA Number (Optional)" 
                  name="fcraNumber" 
                  value={formData.fcraNumber} 
                  onChange={handleChange} 
                  error={!!errors.fcraNumber} 
                  helperText={errors.fcraNumber || 'Format: 12345 (5 digits)'} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="GSTIN (Optional)" 
                  name="gstin" 
                  value={formData.gstin} 
                  onChange={handleChange} 
                  error={!!errors.gstin} 
                  helperText={errors.gstin || 'Format: 22AAAAA1234A1Z5'} 
                />
              </Grid>
            </Grid>
          </Fade>
        );
      case 4: // Bank Details
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Bank Account Information
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Please provide your primary bank account details and FCRA account details if applicable
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="Account Number" 
                  name="accountNumber" 
                  value={formData.accountNumber} 
                  onChange={handleChange} 
                  error={!!errors.accountNumber} 
                  helperText={errors.accountNumber} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="Bank Name" 
                  name="bankName" 
                  value={formData.bankName} 
                  onChange={handleChange} 
                  error={!!errors.bankName} 
                  helperText={errors.bankName} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="IFSC Code" 
                  name="ifscCode" 
                  value={formData.ifscCode} 
                  onChange={handleChange} 
                  error={!!errors.ifscCode} 
                  helperText={errors.ifscCode || 'Format: SBIN0123456'} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  required 
                  label="Branch Address" 
                  name="branchAddress" 
                  value={formData.branchAddress} 
                  onChange={handleChange} 
                  error={!!errors.branchAddress} 
                  helperText={errors.branchAddress} 
                />
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  FCRA Bank Account Details (Optional)
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="FCRA Account Number (Optional)" 
                  name="fcraAccountNumber" 
                  value={formData.fcraAccountNumber} 
                  onChange={handleChange} 
                  error={!!errors.fcraAccountNumber} 
                  helperText={errors.fcraAccountNumber} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="FCRA Bank Name (Optional)" 
                  name="fcraBankName" 
                  value={formData.fcraBankName} 
                  onChange={handleChange} 
                  error={!!errors.fcraBankName} 
                  helperText={errors.fcraBankName} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="FCRA IFSC Code (Optional)" 
                  name="fcraIfscCode" 
                  value={formData.fcraIfscCode} 
                  onChange={handleChange} 
                  error={!!errors.fcraIfscCode} 
                  helperText={errors.fcraIfscCode} 
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="FCRA Branch Address (Optional)" 
                  name="fcraBranchAddress" 
                  value={formData.fcraBranchAddress} 
                  onChange={handleChange} 
                  error={!!errors.fcraBranchAddress} 
                  helperText={errors.fcraBranchAddress} 
                />
              </Grid>
            </Grid>
          </Fade>
        );
      case 5: // Board Members
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Board Members Information
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Please provide details for at least 3 board members
                </Typography>
              </Grid>
              {formData.boardMembers.map((member, index) => (
                <Grid item xs={12} key={index}>
                  <Paper 
                    elevation={1} 
                    sx={{ 
                      p: 3, 
                      mb: 2,
                      background: alpha(theme.palette.primary.main, 0.05)
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" color="primary">
                        Board Member {index + 1}
                      </Typography>
                      {formData.boardMembers.length > 1 && (
                        <IconButton 
                          color="error" 
                          onClick={() => {
                            const updatedMembers = [...formData.boardMembers];
                            updatedMembers.splice(index, 1);
                            setFormData({ ...formData, boardMembers: updatedMembers });
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          fullWidth 
                          required 
                          label="Name" 
                          value={member.name} 
                          onChange={(e) => handleBoardMemberChange(index, 'name', e.target.value)} 
                          error={!!errors[`boardMembers[${index}].name`]} 
                          helperText={errors[`boardMembers[${index}].name`]} 
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          fullWidth 
                          required 
                          label="Designation" 
                          value={member.designation} 
                          onChange={(e) => handleBoardMemberChange(index, 'designation', e.target.value)} 
                          error={!!errors[`boardMembers[${index}].designation`]} 
                          helperText={errors[`boardMembers[${index}].designation`]} 
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          fullWidth 
                          required 
                          label="Aadhaar Number" 
                          value={member.aadhaarNumber} 
                          onChange={(e) => handleBoardMemberChange(index, 'aadhaarNumber', e.target.value)} 
                          error={!!errors[`boardMembers[${index}].aadhaarNumber`]} 
                          helperText={errors[`boardMembers[${index}].aadhaarNumber`] || 'Format: 123456789012 (12 digits)'} 
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          fullWidth 
                          required 
                          label="PAN Number" 
                          value={member.panNumber} 
                          onChange={(e) => handleBoardMemberChange(index, 'panNumber', e.target.value)} 
                          error={!!errors[`boardMembers[${index}].panNumber`]} 
                          helperText={errors[`boardMembers[${index}].panNumber`] || 'Format: AAATU1234F'} 
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField 
                          fullWidth 
                          required 
                          label="Contact Number" 
                          value={member.contactNumber} 
                          onChange={(e) => handleBoardMemberChange(index, 'contactNumber', e.target.value)} 
                          error={!!errors[`boardMembers[${index}].contactNumber`]} 
                          helperText={errors[`boardMembers[${index}].contactNumber`] || 'Must be 10 digits'} 
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
              ))}
              <Grid item xs={12}>
                <Button
                  onClick={addBoardMember}
                  variant="outlined"
                  startIcon={<AddIcon />}
                  sx={{
                    borderRadius: 2,
                    px: 4,
                    py: 1
                  }}
                >
                  Add Board Member
                </Button>
              </Grid>
              {errors.boardMembers && (
                <Grid item xs={12}>
                  <Typography color="error" variant="body2">
                    {errors.boardMembers}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Fade>
        );
      case 6: // Documents
        return (
          <Fade in timeout={500}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ color: theme.palette.primary.main }}>
                  Required Documents
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Please upload all required documents in PDF or image format
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload Registration Certificate</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.registrationCertificate ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.registrationCertificate ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="registrationCertificate"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.registrationCertificate && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.registrationCertificate.name}
                      </Typography>
                    )}
                    {errors.registrationCertificate && (
                      <Typography color="error" variant="caption">
                        {errors.registrationCertificate}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload PAN Card</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.panCard ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.panCard ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="panCard"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.panCard && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.panCard.name}
                      </Typography>
                    )}
                    {errors.panCard && (
                      <Typography color="error" variant="caption">
                        {errors.panCard}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload 12A Certificate</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.twelveACertificate ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.twelveACertificate ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="twelveACertificate"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.twelveACertificate && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.twelveACertificate.name}
                      </Typography>
                    )}
                    {errors.twelveACertificate && (
                      <Typography color="error" variant="caption">
                        {errors.twelveACertificate}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload 80G Certificate</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.eightyGCertificate ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.eightyGCertificate ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="eightyGCertificate"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.eightyGCertificate && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.eightyGCertificate.name}
                      </Typography>
                    )}
                    {errors.eightyGCertificate && (
                      <Typography color="error" variant="caption">
                        {errors.eightyGCertificate}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload Bank Statement</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.bankStatement ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.bankStatement ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="bankStatement"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.bankStatement && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.bankStatement.name}
                      </Typography>
                    )}
                    {errors.bankStatement && (
                      <Typography color="error" variant="caption">
                        {errors.bankStatement}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 3,
                    mb: 2,
                    background: alpha(theme.palette.primary.main, 0.05),
                    width: '100%',
                    overflowX: 'hidden'
                  }}
                >
                  <Typography variant="body1" gutterBottom>Upload MOA/AOA (Optional)</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      color={formData.moaAoa ? "success" : "primary"}
                      sx={{ width: 'fit-content' }}
                    >
                      {formData.moaAoa ? "Change File" : "Select File"}
                      <input
                        type="file"
                        name="moaAoa"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        hidden
                      />
                    </Button>
                    {formData.moaAoa && (
                      <Typography variant="body2" color="success.main" sx={{ wordBreak: 'break-word' }}>
                        Selected: {formData.moaAoa.name}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Fade>
        );
      default: return null;
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      py: 4
    }}>
      <Container maxWidth="lg">
        <Paper 
          elevation={3} 
          sx={{ 
            p: 4,
            borderRadius: 2,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)'
          }}
        >
          <Box sx={{ 
            textAlign: 'center',
            mb: 4,
            background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
            p: 3,
            borderRadius: 2,
            color: 'white'
          }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
              Register Your NGO
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Join our platform to showcase your NGO and receive donations
            </Typography>
          </Box>

          <LinearProgress 
            variant="determinate" 
            value={progress} 
            sx={{ 
              height: 8, 
              borderRadius: 4,
              mb: 4,
              '& .MuiLinearProgress-bar': {
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
              }
            }} 
          />

          <Stepper 
            activeStep={activeStep} 
            sx={{ 
              pt: 3, 
              pb: 5,
              '& .MuiStepLabel-label': {
                fontWeight: 500,
                fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' }
              },
              '& .MuiStepLabel-label.Mui-active': {
                fontWeight: 600,
                color: theme.palette.primary.main
              },
              '& .MuiStepLabel-label.Mui-completed': {
                color: theme.palette.success.main
              },
              '& .MuiStepIcon-root': {
                fontSize: { xs: '1.2rem', sm: '1.5rem', md: '1.8rem' }
              }
            }}
          >
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStepContent(activeStep)}

          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            mt: 4,
            gap: 2
          }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              sx={{
                borderRadius: 2,
                px: 4,
                py: 1
              }}
            >
              Back
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleNext}
              disabled={loading}
              endIcon={activeStep === steps.length - 1 ? null : <ArrowForwardIcon />}
              sx={{
                borderRadius: 2,
                px: 4,
                py: 1,
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #1CB5E0 90%)',
                }
              }}
            >
              {activeStep === steps.length - 1 ? (
                loading ? <CircularProgress size={24} /> : 'Register'
              ) : 'Next'}
            </Button>
          </Box>

          <Divider sx={{ my: 4 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <Typography 
                variant="body1" 
                color="primary"
                sx={{
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Already have an account? Login
              </Typography>
            </Link>
          </Box>
        </Paper>
      </Container>

      {/* Registration Success Dialog */}
      <Dialog
        open={openSuccessDialog}
        onClose={() => navigate('/')}
        aria-labelledby="registration-success-dialog-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="registration-success-dialog-title" sx={{ textAlign: 'center', pt: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {registrationStatus.status === 'pending' ? (
              <WarningAmberIcon color="warning" sx={{ fontSize: 60, mb: 2 }} />
            ) : (
              <CheckCircleOutlineIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
            )}
            {registrationStatus.status === 'pending' ? 'Registration Pending Approval' : 'Registration Successful'}
          </Box>
        </DialogTitle>
        <DialogContent>
          <Card variant="outlined" sx={{ mb: 3, backgroundColor: 'rgba(255, 152, 0, 0.1)', border: '1px solid #FF9800' }}>
            <CardContent>
              <Typography variant="body1" color="text.primary" gutterBottom>
                {registrationStatus.message || 'Your registration is pending admin approval. You will receive an email once approved.'}
              </Typography>
            </CardContent>
          </Card>
          
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Registration Number:
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            {registrationStatus.registrationNumber}
          </Typography>
          
          <Typography variant="body2" color="text.secondary">
            Please save your registration number for future reference. You can use either this registration number or your email address to log in after your account is approved.
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            You will receive an email notification once your registration has been reviewed by our admin team.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, justifyContent: 'center' }}>
          <Button 
            onClick={() => navigate('/')} 
            variant="contained" 
            color="primary" 
            size="large"
            sx={{ minWidth: 150 }}
          >
            Back to Home
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Register;