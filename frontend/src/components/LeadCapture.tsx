import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Divider,
  Chip,
} from '@mui/material';
import { toast } from 'react-toastify';
import { City, BrokerOffice, CreateLeadDto } from '../services/queryApi';
import { useCreateLead, useAssignLead } from '../hooks/useApi';
import BrokerCard from './BrokerCard';
import CityAutocomplete from './CityAutocomplete';

interface FormData extends CreateLeadDto {}

interface LeadCaptureState {
  isSubmitting: boolean;
  success: boolean;
  suggestedBrokers: BrokerOffice[];
  selectedLead?: any;
  selectedCity?: City | null;
}

const LeadCapture: React.FC = () => {
  const [state, setState] = useState<LeadCaptureState>({
    isSubmitting: false,
    success: false,
    suggestedBrokers: [],
    selectedCity: null,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      emailAddress: '',
      cityId: '',
      comment: '',
    },
  });



  // React Query mutations
  const createLeadMutation = useCreateLead();
  const assignLeadMutation = useAssignLead();

  const onSubmit = async (data: FormData) => {
    setState(prev => ({ ...prev, isSubmitting: true }));
    
    try {
      const response = await createLeadMutation.mutateAsync(data);
      
      setState(prev => ({
        ...prev,
        isSubmitting: false,
        success: true,
        suggestedBrokers: response.suggestedBrokers,
        selectedLead: response.lead,
      }));
      
      toast.success('Lead created successfully!');
    } catch (error: any) {
      setState(prev => ({ ...prev, isSubmitting: false }));
      toast.error(error.message || 'Failed to create lead');
    }
  };

  const handleAssignBroker = async (brokerOfficeId: string) => {
    if (!state.selectedLead) return;

    try {
      await assignLeadMutation.mutateAsync({
        leadId: state.selectedLead.id,
        brokerOfficeId
      });
      toast.success('Lead assigned successfully!');
      
      // Update the broker assignment in state
      setState(prev => ({
        ...prev,
        suggestedBrokers: prev.suggestedBrokers.map(broker =>
          broker.id === brokerOfficeId
            ? { ...broker, hasAssigned: true }
            : broker
        ),
      }));
    } catch (error: any) {
      toast.error(error.message || 'Failed to assign lead');
    }
  };

  const handleReset = () => {
    reset();
    setState({
      isSubmitting: false,
      success: false,
      suggestedBrokers: [],
      selectedCity: null,
    });
  };

  if (state.success) {
    return (
      <Box className="lead-form-container">
        <Card>
          <CardContent>
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Lead Created Successfully!
              </Typography>
              <Typography variant="body2">
                Thank you for your interest! We've found the following broker offices for you:
              </Typography>
            </Alert>

            {state.suggestedBrokers.length > 0 && (
              <Box>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  Recommended Broker Offices
                  <Chip 
                    label={`${state.suggestedBrokers.length} found`} 
                    color="primary" 
                    size="small" 
                  />
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Click "Contact This Office" to assign your lead to a specific broker.
                </Typography>
                
                <Grid container spacing={3} sx={{ mt: 1 }}>
                  {state.suggestedBrokers.map((broker) => (
                    <Grid item xs={12} md={6} key={broker.id}>
                      <BrokerCard
                        broker={broker}
                        onAssign={() => handleAssignBroker(broker.id)}
                        showAssignButton={true}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            <Divider sx={{ my: 3 }} />
            
            <Button 
              variant="outlined" 
              onClick={handleReset}
              size="large"
            >
              Create Another Lead
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box className="lead-form-container">
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom align="center" color="primary">
            Find Your Perfect Home in Norway
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
            Connect with local real estate professionals to find your dream property
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              {/* Full Name */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name="fullName"
                  control={control}
                  rules={{ 
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Full Name"
                      fullWidth
                      required
                      error={!!errors.fullName}
                      helperText={errors.fullName?.message}
                      placeholder="Enter your full name"
                    />
                  )}
                />
              </Grid>

              {/* Phone Number */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name="phoneNumber"
                  control={control}
                  rules={{ 
                    required: 'Phone number is required',
                    validate: (value: string) => {
                      // Remove all spaces, dashes, and other formatting
                      const cleaned = value.replace(/[\s\-()]/g, '');
                      
                      // Check for Norwegian mobile numbers (8 digits starting with 4 or 9)
                      const mobilePattern = /^(\+47|0047|47)?(4|9)\d{7}$/;
                      
                      // Check for Norwegian landline numbers (8 digits, various patterns)
                      const landlinePattern = /^(\+47|0047|47)?[2-9]\d{7}$/;
                      
                      if (mobilePattern.test(cleaned) || landlinePattern.test(cleaned)) {
                        return true;
                      }
                      
                      return 'Please enter a valid Norwegian phone number';
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Phone Number"
                      fullWidth
                      error={!!errors.phoneNumber}
                      helperText={errors.phoneNumber?.message || 'Norwegian format:\n+47 4XX XXX XXX (mobile)\n+47 2X XXX XXX (landline)'}
                      placeholder="+47 412 34 567"
                    />
                  )}
                />
              </Grid>

              {/* Email Address */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name="emailAddress"
                  control={control}
                  rules={{ 
                    required: 'Email address is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Please enter a valid email address'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Email Address"
                      type="email"
                      fullWidth
                      required
                      error={!!errors.emailAddress}
                      helperText={errors.emailAddress?.message}
                      placeholder="your.email@example.com"
                    />
                  )}
                />
              </Grid>

              {/* City Selection */}
              <Grid item xs={12} sm={6}>
                <Controller
                  name="cityId"
                  control={control}
                  rules={{ required: 'Please select a city' }}
                  render={({ field }) => (
                    <CityAutocomplete
                      value={state.selectedCity}
                      onCitySelect={(city) => {
                        setState(prev => ({ ...prev, selectedCity: city }));
                        field.onChange(city?.id || '');
                      }}
                      placeholder="Start typing to search Norwegian cities"
                      error={!!errors.cityId}
                      helperText={errors.cityId?.message}
                      required
                    />
                  )}
                />
              </Grid>

              {/* Comment */}
              <Grid item xs={12}>
                <Controller
                  name="comment"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Comment (Optional)"
                      multiline
                      rows={3}
                      fullWidth
                      placeholder="Tell us about your property requirements, preferred locations, budget range, etc."
                    />
                  )}
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={state.isSubmitting}
                  sx={{ py: 1.5 }}
                >
                  {state.isSubmitting ? (
                    <>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Creating Lead...
                    </>
                  ) : (
                    'Find My Perfect Home'
                  )}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LeadCapture;