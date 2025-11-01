import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  IconButton,
  Box,
  Typography,
  Paper
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const UnderDevelopmentModal = ({ isOpen, onClose, featureName }) => {
  const navigate = useNavigate();
  
  const handleClose = () => {
    onClose();
    navigate('/dashboard');
  };

  // Content specific to each feature
  const getFeatureContent = () => {
    switch(featureName) {
      case 'Volunteer Management':
        return {
          title: 'Volunteer Management Coming Soon',
          description: 'We\'re building a comprehensive volunteer management system where you can:',
          bulletPoints: [
            'Register and track volunteer profiles',
            'Schedule volunteer shifts and assignments',
            'Track volunteer hours and contributions',
            'Generate reports on volunteer activities'
          ],
          note: 'Your volunteers are the backbone of your organization. We\'re creating tools to help you manage them effectively.'
        };
      case 'Reports & Analytics':
        return {
          title: 'Reports & Analytics Coming Soon',
          description: 'Our advanced reporting system will provide:',
          bulletPoints: [
            'Customizable dashboards with key metrics',
            'Detailed financial reports and donation analytics',
            'Impact measurement tools',
            'Exportable reports for stakeholders and donors'
          ],
          note: 'Data-driven decisions help your NGO maximize impact. Our reporting tools will give you the insights you need.'
        };
      case 'Campaign Creation':
        return {
          title: 'Campaign Creation Tools Coming Soon',
          description: 'Our campaign management suite will help you:',
          bulletPoints: [
            'Create and launch fundraising campaigns',
            'Track campaign progress and donor engagement',
            'Manage campaign resources and schedules',
            'Analyze campaign effectiveness'
          ],
          note: 'Effective campaigns are crucial for NGO success. We\'re building tools to help you create compelling campaigns that resonate with donors.'
        };
      case 'Event Creation':
        return {
          title: 'Event Management Tools Coming Soon',
          description: 'Our event planning system will enable you to:',
          bulletPoints: [
            'Create and schedule events with detailed information',
            'Manage event registrations and attendance',
            'Send automated reminders to participants',
            'Collect feedback and measure event success'
          ],
          note: 'Events are opportunities to connect with your community. Our tools will make event planning and execution seamless.'
        };
      default:
        return {
          title: 'This Feature is Coming Soon',
          description: 'We\'re working hard to bring you this feature as soon as possible.',
          bulletPoints: [],
          note: 'Your patience and support are greatly appreciated as we continue to develop new tools to help your organization thrive.'
        };
    }
  };

  const content = getFeatureContent();

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      aria-labelledby="under-development-dialog-title"
      PaperProps={{
        sx: {
          borderRadius: 1,
          maxWidth: '600px',
          width: '90%',
          mx: 'auto',
          p: 2
        }
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <CloseIcon />
        </IconButton>

        <DialogTitle 
          id="under-development-dialog-title" 
          sx={{ 
            textAlign: 'center',
            fontFamily: 'serif',
            fontSize: '1.8rem',
            fontWeight: 'normal',
            fontStyle: 'italic',
            mb: 0,
            pb: 1
          }}
        >
          {content.title}
        </DialogTitle>

        <DialogContent>
          <DialogContentText 
            sx={{ 
              textAlign: 'center',
              my: 2,
              color: 'text.primary'
            }}
          >
            {content.description}
          </DialogContentText>

          {content.bulletPoints.length > 0 && (
            <Box sx={{ my: 2, pl: 2 }}>
              {content.bulletPoints.map((point, index) => (
                <DialogContentText
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    my: 1,
                    color: 'text.primary',
                    '&:before': {
                      content: '"•"',
                      marginRight: 1,
                      color: 'primary.main',
                      fontWeight: 'bold',
                      fontSize: '1.2rem'
                    }
                  }}
                >
                  {point}
                </DialogContentText>
              ))}
            </Box>
          )}

          <DialogContentText 
            sx={{ 
              textAlign: 'center',
              my: 2,
              color: 'text.primary',
              fontStyle: 'italic'
            }}
          >
            {content.note}
          </DialogContentText>

          <DialogContentText 
            sx={{ 
              textAlign: 'center',
              mt: 4,
              mb: 2,
              color: 'text.primary'
            }}
          >
            Thank you for your patience and understanding!
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', mb: 1 }}>
          <Button 
            onClick={handleClose}
            variant="contained"
            sx={{
              borderRadius: 28,
              px: 4
            }}
          >
            Got it
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default UnderDevelopmentModal; 