import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Box,
  Avatar,
  Link,
  Divider,
} from '@mui/material';
import {
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Language as WebsiteIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { BrokerOffice } from '../services/queryApi';

interface BrokerCardProps {
  broker: BrokerOffice;
  onAssign?: () => void;
  showAssignButton?: boolean;
}

const BrokerCard: React.FC<BrokerCardProps> = ({ 
  broker, 
  onAssign, 
  showAssignButton = false 
}) => {
  const formatPhoneNumber = (phone: string) => {
    // Format Norwegian phone numbers for display
    if (phone.startsWith('+47')) {
      const number = phone.substring(3);
      return `+47 ${number.substring(0, 2)} ${number.substring(2, 4)} ${number.substring(4, 6)} ${number.substring(6)}`;
    }
    return phone;
  };

  return (
    <Card className="broker-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
            <BusinessIcon />
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="div" noWrap>
              {broker.name}
            </Typography>
            <Chip
              label={broker.city.name}
              size="small"
              variant="outlined"
              sx={{ mt: 0.5 }}
            />
          </Box>
        </Box>

        {/* Description */}
        {broker.description && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {broker.description}
          </Typography>
        )}

        {/* Contact Information */}
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <PhoneIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
            <Link href={`tel:${broker.contactPhone}`} color="inherit" underline="hover">
              <Typography variant="body2">
                {formatPhoneNumber(broker.contactPhone)}
              </Typography>
            </Link>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EmailIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
            <Link href={`mailto:${broker.contactEmail}`} color="inherit" underline="hover">
              <Typography variant="body2" noWrap>
                {broker.contactEmail}
              </Typography>
            </Link>
          </Box>

          {broker.address && (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
              <LocationIcon sx={{ fontSize: 16, mr: 1, mt: 0.5, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {broker.address}
              </Typography>
            </Box>
          )}

          {broker.websiteUrl && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <WebsiteIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
              <Link 
                href={broker.websiteUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                color="primary"
                underline="hover"
              >
                <Typography variant="body2">
                  Visit Website
                </Typography>
              </Link>
            </Box>
          )}
        </Box>

        {/* Location Info */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Chip
            label={`${broker.city.region} Region`}
            size="small"
            color="secondary"
            variant="outlined"
          />
          {broker.city.postalCode && (
            <Chip
              label={broker.city.postalCode}
              size="small"
              variant="outlined"
            />
          )}
        </Box>

        {/* Action Button */}
        {showAssignButton && onAssign && (
          <>
            <Divider sx={{ mb: 2 }} />
            <Button
              variant="contained"
              fullWidth
              onClick={onAssign}
              sx={{ mt: 'auto' }}
            >
              Contact This Office
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default BrokerCard;