import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Paper, 
  TextField,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  IconButton,
  Card,
  CardMedia,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  Breadcrumbs,
  Link
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon,
  Upload as UploadIcon,
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const CATEGORIES = [
  'Education',
  'Healthcare',
  'Environment',
  'Animal Welfare',
  'Women Empowerment',
  'Child Welfare',
  'Others'
];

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

const Profile = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ngoData, setNgoData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    ngo_card_img: '',
    establishedYear: '',
    shortdescriptoin: '',
    description: '',
    goals: [],
    categories: [],
    phone: '',
    website: '',
    street: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: ''
    },
    achievements: [],
    images: {
      logo: '',
      gallery: []
    }
  });
  const [newGoal, setNewGoal] = useState('');
  const [newAchievement, setNewAchievement] = useState('');
  const [errors, setErrors] = useState({});
  const [logoFile, setLogoFile] = useState(null);
  const [cardImgFile, setCardImgFile] = useState(null);
  const [galleryFile, setGalleryFile] = useState(null);
  
  // Add preview URLs for selected files
  const [logoPreview, setLogoPreview] = useState(null);
  const [cardImgPreview, setCardImgPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('ngoToken');
    if (!token) {
      navigate('/');
      return;
    }

    fetchNGOData();
  }, [navigate]);

  // Function to fetch NGO data
  const fetchNGOData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('ngoToken');
      
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/ngo-dashboard/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      setNgoData(response.data);
      
      // Initialize form data with NGO data
      setFormData({
        name: response.data.name || '',
        ngo_card_img: response.data.ngo_card_img || '',
        establishedYear: response.data.establishedYear || '',
        shortdescriptoin: response.data.shortdescriptoin || '',
        description: response.data.description || '',
        goals: response.data.goals || [],
        categories: response.data.categories || [],
        phone: response.data.contactDetails?.phone || '',
        website: response.data.contactDetails?.website || '',
        street: response.data.address?.street || '',
        city: response.data.address?.city || '',
        state: response.data.address?.state || '',
        country: response.data.address?.country || '',
        postalCode: response.data.address?.postalCode || '',
        socialMedia: {
          facebook: response.data.socialMedia?.facebook || '',
          twitter: response.data.socialMedia?.twitter || '',
          instagram: response.data.socialMedia?.instagram || '',
          linkedin: response.data.socialMedia?.linkedin || ''
        },
        achievements: response.data.achievements || [],
        images: {
          logo: response.data.images?.logo || '',
          gallery: response.data.images?.gallery || []
        }
      });
    } catch (error) {
      console.error('Error fetching NGO data:', error);
      toast.error('Failed to load NGO profile. Please try again.');
      if (error.response?.status === 401) {
        localStorage.removeItem('ngoToken');
        localStorage.removeItem('ngoInfo');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested objects
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    
    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleCategoriesChange = (event) => {
    const {
      target: { value },
    } = event;
    setFormData({
      ...formData,
      categories: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handleAddGoal = () => {
    if (newGoal.trim()) {
      setFormData({
        ...formData,
        goals: [...formData.goals, newGoal.trim()]
      });
      setNewGoal('');
    }
  };

  const handleRemoveGoal = (index) => {
    const updatedGoals = [...formData.goals];
    updatedGoals.splice(index, 1);
    setFormData({
      ...formData,
      goals: updatedGoals
    });
  };

  const handleAddAchievement = () => {
    if (newAchievement.trim()) {
      setFormData({
        ...formData,
        achievements: [...formData.achievements, [newAchievement.trim()]]
      });
      setNewAchievement('');
    }
  };

  const handleRemoveAchievement = (index) => {
    const updatedAchievements = [...formData.achievements];
    updatedAchievements.splice(index, 1);
    setFormData({
      ...formData,
      achievements: updatedAchievements
    });
  };

  const handleLogoChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setLogoPreview(previewUrl);
      
      // Cleanup the URL when component unmounts
      return () => URL.revokeObjectURL(previewUrl);
    }
  };

  const handleCardImgChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setCardImgFile(file);
      
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setCardImgPreview(previewUrl);
      
      // Cleanup the URL when component unmounts
      return () => URL.revokeObjectURL(previewUrl);
    }
  };

  const handleGalleryChange = (e) => {
    if (e.target.files[0]) {
      const file = e.target.files[0];
      setGalleryFile(file);
      
      // Create a preview URL
      const previewUrl = URL.createObjectURL(file);
      setGalleryPreview(previewUrl);
      
      // Cleanup the URL when component unmounts
      return () => URL.revokeObjectURL(previewUrl);
    }
  };

  const handleRemoveGalleryImage = (index) => {
    const updatedGallery = [...formData.images.gallery];
    updatedGallery.splice(index, 1);
    setFormData({
      ...formData,
      images: {
        ...formData.images,
        gallery: updatedGallery
      }
    });
  };

  // Remove logo image
  const handleRemoveLogo = () => {
    setFormData({
      ...formData,
      images: {
        ...formData.images,
        logo: ''
      }
    });
    setLogoPreview(null);
    setLogoFile(null);
    toast.success('Logo removed');
  };

  // Remove card image
  const handleRemoveCardImage = () => {
    setFormData({
      ...formData,
      ngo_card_img: ''
    });
    setCardImgPreview(null);
    setCardImgFile(null);
    toast.success('Card image removed');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = 'Name is required';
    }
    if (!formData.description) {
      newErrors.description = 'Description is required';
    }
    if (!formData.shortdescriptoin) {
      newErrors.shortdescriptoin = 'Short description is required';
    }
    if (!formData.establishedYear) {
      newErrors.establishedYear = 'Established year is required';
    }
    if (!formData.categories || formData.categories.length === 0) {
      newErrors.categories = 'Please select at least one category';
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }
    if (!formData.street) {
      newErrors.street = 'Street is required';
    }
    if (!formData.city) {
      newErrors.city = 'City is required';
    }
    if (!formData.state) {
      newErrors.state = 'State is required';
    }
    if (!formData.country) {
      newErrors.country = 'Country is required';
    }
    if (!formData.postalCode) {
      newErrors.postalCode = 'Postal code is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Resize and compress image before upload
  const resizeAndCompressImage = async (file, maxWidth = 1200, quality = 0.8) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          
          // Calculate new dimensions while maintaining aspect ratio
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            const ratio = maxWidth / width;
            width = maxWidth;
            height = height * ratio;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convert to base64 with compression
          const base64 = canvas.toDataURL(file.type, quality);
          
          resolve(base64);
        };
      };
      
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        resolve(null);
      };
    });
  };

  // Upload image as base64
  const uploadImage = async (file, type) => {
    if (!file) return null;
    
    try {
      const token = localStorage.getItem('ngoToken');
      console.log(`Processing ${type} image, token present: ${!!token}`);
      
      toast.loading(`Processing ${type} image...`, { id: `${type}-processing` });
      
      // Resize and compress image
      const base64Image = await resizeAndCompressImage(file);
      
      if (!base64Image || !base64Image.includes('base64')) {
        console.error('Failed to process image');
        toast.error(`Failed to process ${type} image. Please try a different image.`, { id: `${type}-processing` });
        return null;
      }
      
      // Log image size for debugging
      const sizeInBytes = Math.ceil((base64Image.length * 3) / 4);
      const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
      console.log(`Processed ${type} image: ${sizeInMB}MB`);
      
      toast.loading(`Uploading ${type} image (${sizeInMB}MB)...`, { id: `${type}-processing` });
      
      // Send base64 image directly
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/ngo-dashboard/upload-base64-image/${type}`,
        { 
          image: base64Image,
          fileName: file.name,
          fileType: file.type
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000 // 60 second timeout for larger images
        }
      );
      
      console.log(`${type} image uploaded successfully as base64`);
      toast.success(`${type} image uploaded successfully!`, { id: `${type}-processing` });
      return response.data.imageUrl || base64Image;
    } catch (error) {
      console.error(`Error uploading ${type} image:`, error);
      let errorMessage = `Failed to upload ${type} image.`;
      
      if (error.response) {
        if (error.response.status === 413) {
          errorMessage = `${type} image is too large. Please try a smaller image.`;
        } else {
          errorMessage = `${error.response.data?.message || error.message}`;
        }
      }
      
      toast.error(errorMessage, { id: `${type}-processing` });
      return null;
    }
  };

  // Get NGO Saathi URL base
  const getNGOSaathiBaseURL = () => {
    // Default NGO Saathi URL
    const defaultSaathiURL = "http://localhost:5173";
    
    // Current origin might be like "http://localhost:5173" or "https://panel.ngosaathi.org"
    const currentOrigin = window.location.origin;
    let result = defaultSaathiURL;
    
    try {
      // If we're in production with a domain like "panel.ngosaathi.org"
      if (currentOrigin.includes('panel.')) {
        // Replace "panel." with empty string to get the main domain
        result = currentOrigin.replace('panel.', '');
      }
      
      // For localhost development, we know NGO Saathi is likely running on port 5175
      else if (currentOrigin.includes('localhost')) {
        result = "http://localhost:5173";
      }
      
      // Log the URL being used (helpful for debugging)
      console.log(`NGO Saathi URL: ${result} (from origin: ${currentOrigin})`);
      return result;
    } catch (error) {
      console.error("Error determining NGO Saathi URL:", error);
      return defaultSaathiURL;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    const token = localStorage.getItem('ngoToken');
    let updateToastId = null;
    
    try {
      // Show initial progress toast
      updateToastId = toast.loading('Processing profile update...');
      
      // Upload images if provided
      let logoUrl = formData.images?.logo || '';
      let cardImgUrl = formData.ngo_card_img || '';
      let galleryUrls = [...(formData.images?.gallery || [])];
      
      // Upload logo if provided
      if (logoFile) {
        const uploadedLogoUrl = await uploadImage(logoFile, 'logo');
        if (uploadedLogoUrl) {
          logoUrl = uploadedLogoUrl;
        }
      }
      
      // Upload card image if provided
      if (cardImgFile) {
        const uploadedCardImgUrl = await uploadImage(cardImgFile, 'card');
        if (uploadedCardImgUrl) {
          cardImgUrl = uploadedCardImgUrl;
        }
      }
      
      // Upload gallery image if provided
      if (galleryFile) {
        const uploadedGalleryUrl = await uploadImage(galleryFile, 'gallery');
        if (uploadedGalleryUrl) {
          galleryUrls.push(uploadedGalleryUrl);
          
          // Clear gallery file and preview after successful upload
          setGalleryFile(null);
          setGalleryPreview(null);
        }
      }
      
      // Update the profile with the new image URLs
      toast.loading('Sending profile information to server...', { id: updateToastId });
      
      const updateData = {
        name: formData.name,
        ngo_card_img: cardImgUrl,
        establishedYear: formData.establishedYear,
        shortdescriptoin: formData.shortdescriptoin,
        description: formData.description,
        goals: formData.goals,
        categories: formData.categories,
        contactDetails: {
          phone: formData.phone,
          website: formData.website,
          email: ngoData.contactDetails.email // Keep the original email
        },
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          postalCode: formData.postalCode
        },
        socialMedia: formData.socialMedia,
        achievements: formData.achievements,
        images: {
          logo: logoUrl,
          gallery: galleryUrls
        }
      };
      
      console.log('Updating profile with data:', JSON.stringify(updateData).substring(0, 500) + '...');
      
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/ngo-dashboard/update-profile`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 120000 // 2 minute timeout for large payloads
        }
      );
      
      // Clear file states after successful upload
      setLogoFile(null);
      setLogoPreview(null);
      setCardImgFile(null);
      setCardImgPreview(null);
      
      // Update local state with the updated profile data
      setFormData({
        ...formData,
        ngo_card_img: cardImgUrl,
        images: {
          logo: logoUrl,
          gallery: galleryUrls
        }
      });
      
      // Show success message to user
      toast.success('Profile updated successfully!', { id: updateToastId });
      
      // Refresh the NGO data to reflect the updates
      fetchNGOData();
    } catch (error) {
      console.error("Error updating profile:", error);
      let errorMessage = 'Failed to update profile';
      
      if (error.response) {
        if (error.response.status === 413) {
          errorMessage = 'Profile update too large. Try uploading fewer or smaller images.';
        } else {
          errorMessage = `${error.response?.data?.message || error.message}`;
        }
      }
      
      toast.error(errorMessage, { id: updateToastId });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link
          underline="hover"
          color="inherit"
          sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
          onClick={handleBackToDashboard}
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Dashboard
        </Link>
        <Typography color="text.primary">Profile</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton 
            color="primary" 
            onClick={handleBackToDashboard}
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            NGO Profile
          </Typography>
        </Box>
        <Box>
          <Button 
            variant="outlined" 
            color="secondary" 
            onClick={handleCancel}
            startIcon={<CancelIcon />}
            sx={{ mr: 2 }}
          >
            Cancel
          </Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSubmit}
            startIcon={<SaveIcon />}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Profile Preview
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardMedia
                component="img"
                height="200"
                image={formData.ngo_card_img || 'https://source.unsplash.com/random/400x200/?nonprofit'}
                alt="NGO Card Image"
              />
              <CardContent>
                <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                  {formData.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Established: {formData.establishedYear}
                </Typography>
                {formData.shortdescriptoin && (
                  <Typography variant="body2" color="text.secondary">
                    {formData.shortdescriptoin}
                  </Typography>
                )}
                <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {formData.categories.map((category, index) => (
                    <Chip 
                      key={index} 
                      label={category} 
                      size="small" 
                      color="primary" 
                      variant="outlined" 
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Your Public Profile URL
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                {getNGOSaathiBaseURL()}/NGOProfilePage/{ngoData?.registrationNumber}
              </Typography>
              <Button 
                variant="outlined" 
                color="primary" 
                size="small" 
                sx={{ mt: 1 }}
                onClick={() => {
                  const saathiBaseURL = getNGOSaathiBaseURL();
                  const url = `${saathiBaseURL}/NGOProfilePage/${ngoData?.registrationNumber}`;
                  window.open(url, '_blank');
                }}
              >
                View Public Profile
              </Button>
              <Button 
                variant="text" 
                color="secondary" 
                size="small" 
                sx={{ mt: 1, display: 'block' }}
                onClick={() => {
                  const saathiBaseURL = getNGOSaathiBaseURL();
                  // Use test route to debug connection
                  const url = `${saathiBaseURL}/test-ngo-profile/${ngoData?.registrationNumber}`;
                  window.open(url, '_blank');
                }}
              >
                Test Connection
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={8}>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
              How Your Profile Appears to the Public
            </Typography>
            <Typography variant="body2" paragraph>
              The information you provide here will be visible on your public NGO profile page. This page is accessible to anyone who wants to learn more about your organization, its mission, and how they can support your cause.
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Public Information:
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText 
                    primary="Basic Details" 
                    secondary="Name, establishment year, registration number, logo, and featured image"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Contact Information" 
                    secondary="Your public contact details, address, and website"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="About Your NGO" 
                    secondary="Description, mission, categories, and goals"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Media" 
                    secondary="Image gallery, project photos, and achievements"
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Engagement Opportunities" 
                    secondary="Donation details, volunteer opportunities, and upcoming events"
                  />
                </ListItem>
              </List>
            </Box>
            <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic' }}>
              Keep your profile information up-to-date to ensure potential donors, volunteers, and supporters have accurate information about your organization.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Edit NGO Profile
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Update your NGO's information and contact details
        </Typography>
        <Divider sx={{ my: 3 }} />
        
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={8}>
              <TextField
                required
                fullWidth
                id="name"
                label="NGO Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                required
                fullWidth
                id="establishedYear"
                label="Established Year"
                name="establishedYear"
                type="number"
                value={formData.establishedYear}
                onChange={handleChange}
                error={!!errors.establishedYear}
                helperText={errors.establishedYear}
                InputProps={{ inputProps: { min: 1800, max: new Date().getFullYear() } }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="shortdescriptoin"
                label="Short Description (max 100 characters)"
                name="shortdescriptoin"
                value={formData.shortdescriptoin}
                onChange={handleChange}
                error={!!errors.shortdescriptoin}
                helperText={errors.shortdescriptoin || "A brief summary of your NGO's mission"}
                inputProps={{ maxLength: 100 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="description"
                label="Full Description"
                name="description"
                multiline
                rows={4}
                value={formData.description}
                onChange={handleChange}
                error={!!errors.description}
                helperText={errors.description}
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth required error={!!errors.categories}>
                <InputLabel id="categories-label">Categories</InputLabel>
                <Select
                  labelId="categories-label"
                  id="categories"
                  multiple
                  value={formData.categories}
                  onChange={handleCategoriesChange}
                  input={<OutlinedInput id="select-multiple-chip" label="Categories" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {CATEGORIES.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
                {errors.categories && <Typography color="error" variant="caption">{errors.categories}</Typography>}
              </FormControl>
            </Grid>
            
            {/* Goals */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Goals
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TextField
                  fullWidth
                  id="newGoal"
                  label="Add a Goal"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  sx={{ mr: 1 }}
                />
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={handleAddGoal}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              <List>
                {formData.goals.map((goal, index) => (
                  <ListItem key={index} divider>
                    <ListItemText primary={goal} />
                    <ListItemSecondaryAction>
                      <IconButton edge="end" onClick={() => handleRemoveGoal(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            {/* Contact Information */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="phone"
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                error={!!errors.phone}
                helperText={errors.phone}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="website"
                label="Website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                error={!!errors.website}
                helperText={errors.website}
              />
            </Grid>
            
            {/* Address */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Address
              </Typography>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                id="street"
                label="Street Address"
                name="street"
                value={formData.street}
                onChange={handleChange}
                error={!!errors.street}
                helperText={errors.street}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="city"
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
                required
                fullWidth
                id="state"
                label="State/Province"
                name="state"
                value={formData.state}
                onChange={handleChange}
                error={!!errors.state}
                helperText={errors.state}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                id="country"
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
                required
                fullWidth
                id="postalCode"
                label="Postal Code"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                error={!!errors.postalCode}
                helperText={errors.postalCode}
              />
            </Grid>
            
            {/* Social Media */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Social Media
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="facebook"
                label="Facebook URL"
                name="socialMedia.facebook"
                value={formData.socialMedia.facebook}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="twitter"
                label="Twitter URL"
                name="socialMedia.twitter"
                value={formData.socialMedia.twitter}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="instagram"
                label="Instagram URL"
                name="socialMedia.instagram"
                value={formData.socialMedia.instagram}
                onChange={handleChange}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="linkedin"
                label="LinkedIn URL"
                name="socialMedia.linkedin"
                value={formData.socialMedia.linkedin}
                onChange={handleChange}
              />
            </Grid>
            
            {/* Achievements */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Achievements
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TextField
                  fullWidth
                  id="newAchievement"
                  label="Add an Achievement"
                  value={newAchievement}
                  onChange={(e) => setNewAchievement(e.target.value)}
                  sx={{ mr: 1 }}
                />
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={handleAddAchievement}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              <List>
                {formData.achievements.map((achievement, index) => (
                  <ListItem key={index} divider>
                    <ListItemText primary={achievement[0]} />
                    <ListItemSecondaryAction>
                      <IconButton edge="end" onClick={() => handleRemoveAchievement(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </Grid>
            
            {/* Images */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Images
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1" gutterBottom>
                NGO Card Image
              </Typography>
              {(formData.ngo_card_img || cardImgPreview) && (
                <Box sx={{ mb: 2, position: 'relative' }}>
                  <img 
                    src={cardImgPreview || formData.ngo_card_img} 
                    alt="NGO Card" 
                    style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} 
                  />
                  <Button 
                    variant="contained" 
                    color="error" 
                    onClick={handleRemoveCardImage}
                    startIcon={<DeleteIcon />}
                    size="small"
                    sx={{ 
                      position: 'absolute', 
                      top: 8, 
                      right: 8,
                      zIndex: 2,
                      backgroundColor: 'rgba(211, 47, 47, 0.9)',
                      '&:hover': {
                        backgroundColor: 'rgba(211, 47, 47, 1)'
                      }
                    }}
                  >
                    Remove
                  </Button>
                </Box>
              )}
              <Button
                variant="outlined"
                component="label"
                startIcon={<UploadIcon />}
              >
                Upload Card Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleCardImgChange}
                />
              </Button>
              {cardImgFile && (
                <Typography variant="caption" display="block">
                  Selected: {cardImgFile.name}
                </Typography>
              )}
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1" gutterBottom>
                Logo
              </Typography>
              {(formData.images.logo || logoPreview) && (
                <Box sx={{ mb: 2, position: 'relative' }}>
                  <img 
                    src={logoPreview || formData.images.logo} 
                    alt="NGO Logo" 
                    style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', backgroundColor: '#f5f5f5' }} 
                  />
                  <Button 
                    variant="contained" 
                    color="error" 
                    onClick={handleRemoveLogo}
                    startIcon={<DeleteIcon />}
                    size="small"
                    sx={{ 
                      position: 'absolute', 
                      top: 8, 
                      right: 8,
                      zIndex: 2,
                      backgroundColor: 'rgba(211, 47, 47, 0.9)',
                      '&:hover': {
                        backgroundColor: 'rgba(211, 47, 47, 1)'
                      }
                    }}
                  >
                    Remove
                  </Button>
                </Box>
              )}
              <Button
                variant="outlined"
                component="label"
                startIcon={<UploadIcon />}
              >
                Upload Logo
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleLogoChange}
                />
              </Button>
              {logoFile && (
                <Typography variant="caption" display="block">
                  Selected: {logoFile.name}
                </Typography>
              )}
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Gallery Images
              </Typography>
              <Grid container spacing={2}>
                {formData.images.gallery.map((image, index) => (
                  <Grid item xs={6} sm={4} md={3} key={index}>
                    <Card sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        height="140"
                        image={image}
                        alt={`Gallery image ${index + 1}`}
                      />
                      <Button 
                        variant="contained" 
                        color="error" 
                        onClick={() => handleRemoveGalleryImage(index)}
                        startIcon={<DeleteIcon />}
                        size="small"
                        sx={{ 
                          position: 'absolute', 
                          top: 8, 
                          right: 8,
                          zIndex: 2,
                          backgroundColor: 'rgba(211, 47, 47, 0.9)',
                          '&:hover': {
                            backgroundColor: 'rgba(211, 47, 47, 1)'
                          }
                        }}
                      >
                        Remove
                      </Button>
                    </Card>
                  </Grid>
                ))}
                
                {/* Preview of the gallery image being uploaded */}
                {galleryPreview && (
                  <Grid item xs={6} sm={4} md={3}>
                    <Card>
                      <CardMedia
                        component="img"
                        height="140"
                        image={galleryPreview}
                        alt="New gallery image preview"
                        sx={{ opacity: 0.7 }}
                      />
                      <CardContent sx={{ p: 1 }}>
                        <Typography variant="caption" color="secondary">
                          Preview - Click Save to upload
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
                
                <Grid item xs={6} sm={4} md={3}>
                  <Card sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Button
                      component="label"
                      sx={{ p: 3, height: '100%', width: '100%' }}
                    >
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <AddIcon sx={{ fontSize: 40 }} />
                        <Typography variant="body2">Add Image</Typography>
                      </Box>
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleGalleryChange}
                      />
                    </Button>
                  </Card>
                </Grid>
              </Grid>
              {galleryFile && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Selected: {galleryFile.name}
                </Typography>
              )}
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Container>
  );
};

export default Profile; 