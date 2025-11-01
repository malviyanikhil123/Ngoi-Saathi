import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  LinearProgress,
  Button,
  CardActionArea,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Divider,
  Grid,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LaunchIcon from '@mui/icons-material/Launch';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CategoryIcon from '@mui/icons-material/Category';
import { useState } from 'react';

const CampaignCard = ({ campaign }) => {
  const [open, setOpen] = useState(false);
  
  console.log('Campaign passed to CampaignCard:', campaign);
  
  // Handle different data structures (API campaigns vs MongoDB donation section cards)
  const cardData = campaign.donation_card || campaign;
  
  // Fallback image as a data URI for a gray placeholder with text
  const fallbackImageDataUri = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22288%22%20height%3D%22225%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20288%20225%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E%23holder_18e7d72de79%20text%20%7B%20fill%3Argba(118%2C118%2C118%2C%201)%3Bfont-weight%3Anormal%3Bfont-family%3AHelvetica%2C%20monospace%3Bfont-size%3A14pt%20%7D%20%3C%2Fstyle%3E%3C%2Fdefs%3E%3Cg%20id%3D%22holder_18e7d72de79%22%3E%3Crect%20width%3D%22288%22%20height%3D%22225%22%20fill%3D%22%23A1A1A1%22%3E%3C%2Frect%3E%3Cg%3E%3Ctext%20x%3D%2296.25%22%20y%3D%22118.8%22%3ECampaign%20Image%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E';
  
  // Extract data with fallbacks for different formats
  let imageUrl = cardData.Image_URL || cardData.imageUrl || fallbackImageDataUri;
  
  // Check if the image URL needs the API base URL prefixed
  if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
    // For relative paths that need to be prefixed with API URL
    if (imageUrl.startsWith('/uploads')) {
      imageUrl = `${import.meta.env.VITE_API_URL}${imageUrl}`;
    } else if (!imageUrl.startsWith('/')) {
      imageUrl = `${import.meta.env.VITE_API_URL}/uploads/${imageUrl}`;
    }
  }
  
  console.log('Image URL:', imageUrl);
  
  const ngoName = cardData.NGO_Name || cardData.ngoName || 'NGO Campaign';
  const description = cardData.Description || cardData.description || '';
  const category = cardData.Category || cardData.category || 'General';
  const targetAmount = cardData.Target_Amount || cardData.targetAmount || 0;
  const raisedAmount = cardData.Raised_Amount || cardData.raisedAmount || 0;
  const contactInfo = cardData.Contact || cardData.contact || {};
  const donationLink = cardData.Donation_Link || cardData.donationLink || '#';
  const createdAt = cardData.Created_At || cardData.createdAt || campaign.createdAt || new Date().toISOString();
  
  // MongoDB specific fields
  const isFromDatabase = Boolean(campaign._id);
  const isActive = campaign.isActive !== undefined ? campaign.isActive : true;
  const registrationNumber = campaign.registrationNumber || '';
  
  // Calculate progress percentage with protection against division by zero
  const progressPercentage = targetAmount > 0 
    ? Math.min(Math.round((raisedAmount / targetAmount) * 100), 100) 
    : 0;
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const handleOpenDialog = () => {
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
  };

  // Determine source of data
  const dataSource = campaign._id ? 'MongoDB Database' : 'JSON File';

  return (
    <>
      <Card sx={{ maxWidth: 345, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardActionArea onClick={handleOpenDialog}>
          <CardMedia
            component="img"
            height="140"
            image={imageUrl}
            alt={ngoName}
            sx={{ objectFit: 'cover' }}
            onError={(e) => {
              console.log('Image failed to load:', imageUrl);
              e.target.src = fallbackImageDataUri;
              e.target.onerror = null; // Prevent infinite error loop
            }}
          />
          <CardContent sx={{ flexGrow: 1 }}>
            <Typography gutterBottom variant="h6" component="div" noWrap>
              {ngoName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              mb: 1
            }}>
              {description}
            </Typography>
            <Typography variant="body2" color="primary" sx={{ mb: 1 }}>
              Category: {category}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Raised: {formatCurrency(raisedAmount)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Goal: {formatCurrency(targetAmount)}
              </Typography>
            </Box>
            <Box sx={{ width: '100%', mb: 1 }}>
              <LinearProgress variant="determinate" value={progressPercentage} />
              <Typography variant="body2" color="text.secondary" align="right" sx={{ mt: 0.5 }}>
                {progressPercentage}%
              </Typography>
            </Box>
          </CardContent>
        </CardActionArea>
        <CardActions>
          <Button 
            size="small" 
            color="primary" 
            variant="contained" 
            fullWidth
            onClick={handleOpenDialog}
          >
            View Campaign
          </Button>
        </CardActions>
      </Card>
      
      {/* Campaign Details Dialog */}
      <Dialog 
        open={open} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2
          }}
        >
          <Box display="flex" alignItems="center">
            <Typography variant="h6" component="div">
              {ngoName}
            </Typography>
            <Chip 
              label={`Source: ${dataSource}`} 
              color={isFromDatabase ? 'success' : 'primary'} 
              variant="outlined"
              size="small"
              sx={{ ml: 2 }}
            />
          </Box>
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <CardMedia
                component="img"
                height="250"
                image={imageUrl}
                alt={ngoName}
                sx={{ objectFit: 'cover', borderRadius: 1, mb: 2 }}
                onError={(e) => {
                  console.log('Dialog image failed to load:', imageUrl);
                  e.target.src = fallbackImageDataUri;
                  e.target.onerror = null; // Prevent infinite error loop
                }}
              />
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip 
                  icon={<CategoryIcon />}
                  label={category} 
                  color="primary" 
                  size="small"
                />
                <Chip 
                  icon={<CalendarTodayIcon />}
                  label={`Created: ${formatDate(createdAt)}`} 
                  size="small" 
                  variant="outlined"
                />
                {isFromDatabase && (
                  <Chip 
                    label={isActive ? 'Active' : 'Inactive'}
                    color={isActive ? 'success' : 'error'}
                    size="small" 
                  />
                )}
              </Box>
              
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1">
                    Raised: {formatCurrency(raisedAmount)}
                  </Typography>
                  <Typography variant="body1">
                    Goal: {formatCurrency(targetAmount)}
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={progressPercentage} 
                  sx={{ height: 10, borderRadius: 5 }}
                />
                <Typography variant="body2" align="right" sx={{ mt: 0.5 }}>
                  {progressPercentage}% Complete
                </Typography>
              </Box>
              
              <Divider sx={{ mb: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                About this Campaign
              </Typography>
              
              <Typography variant="body1" paragraph>
                {description}
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  NGO Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <TableContainer>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Organization
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{ngoName}</TableCell>
                      </TableRow>
                      
                      {registrationNumber && (
                        <TableRow>
                          <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                            Registration Number
                          </TableCell>
                          <TableCell sx={{ border: 'none' }}>{registrationNumber}</TableCell>
                        </TableRow>
                      )}
                      
                      <TableRow>
                        <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                          Created Date
                        </TableCell>
                        <TableCell sx={{ border: 'none' }}>{formatDate(createdAt)}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
              
              {/* Contact Information */}
              {(contactInfo.Email || contactInfo.Phone || contactInfo.Address || contactInfo.Website) && (
                <Paper sx={{ p: 2, mb: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Contact Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <TableContainer>
                    <Table size="small">
                      <TableBody>
                        {contactInfo.Email && (
                          <TableRow>
                            <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                              Email
                            </TableCell>
                            <TableCell sx={{ border: 'none' }}>
                              <Link href={`mailto:${contactInfo.Email}`} underline="hover">
                                {contactInfo.Email}
                              </Link>
                            </TableCell>
                          </TableRow>
                        )}
                        
                        {contactInfo.Phone && (
                          <TableRow>
                            <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                              Phone
                            </TableCell>
                            <TableCell sx={{ border: 'none' }}>
                              <Link href={`tel:${contactInfo.Phone}`} underline="hover">
                                {contactInfo.Phone}
                              </Link>
                            </TableCell>
                          </TableRow>
                        )}
                        
                        {contactInfo.Address && (
                          <TableRow>
                            <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                              Address
                            </TableCell>
                            <TableCell sx={{ border: 'none' }}>{contactInfo.Address}</TableCell>
                          </TableRow>
                        )}
                        
                        {contactInfo.Website && (
                          <TableRow>
                            <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                              Website
                            </TableCell>
                            <TableCell sx={{ border: 'none' }}>
                              <Link href={contactInfo.Website} target="_blank" rel="noopener noreferrer" underline="hover">
                                {contactInfo.Website}
                              </Link>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}
              
              {/* Database Info */}
              {isFromDatabase && (
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Database Information
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  
                  <TableContainer>
                    <Table size="small">
                      <TableBody>
                        <TableRow>
                          <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                            Collection
                          </TableCell>
                          <TableCell sx={{ border: 'none' }}>Donation_Section_cards</TableCell>
                        </TableRow>
                        
                        <TableRow>
                          <TableCell component="th" sx={{ fontWeight: 'bold', border: 'none' }}>
                            Status
                          </TableCell>
                          <TableCell sx={{ border: 'none' }}>
                            <Chip 
                              label={isActive ? 'Active' : 'Inactive'} 
                              color={isActive ? 'success' : 'error'} 
                              size="small" 
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseDialog} 
            color="inherit"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CampaignCard; 