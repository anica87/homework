import React, { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Paper,
  Avatar,
  Link,
} from '@mui/material';
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import { useLeads } from '../hooks/useApi';

const LeadsList: React.FC = () => {
  // Use React Query hook
  const { 
    data: leads = [], 
    isLoading: loading, 
    error,
    refetch 
  } = useLeads();

  // Show error toast when there's an error
  useEffect(() => {
    if (error) {
      toast.error('Failed to load leads');
    }
  }, [error]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'primary';
      case 'assigned':
        return 'info';
      case 'contacted':
        return 'warning';
      case 'qualified':
        return 'success';
      case 'closed':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'new':
        return 'New';
      case 'assigned':
        return 'Assigned';
      case 'contacted':
        return 'Contacted';
      case 'qualified':
        return 'Qualified';
      case 'closed':
        return 'Closed';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('no-NO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPhoneNumber = (phone: string) => {
    if (phone.startsWith('+47')) {
      const number = phone.substring(3);
      return `+47 ${number.substring(0, 2)} ${number.substring(2, 4)} ${number.substring(4, 6)} ${number.substring(6)}`;
    }
    return phone;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load leads. Please try again.
        <Button onClick={() => refetch()} sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        All Leads
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Overview of all property leads in the system
      </Typography>

      {leads.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h6" align="center" color="text.secondary">
              No leads found
            </Typography>
            <Typography variant="body2" align="center" color="text.secondary" sx={{ mt: 1 }}>
              Create your first lead using the Lead Capture form
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper} sx={{ boxShadow: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'grey.50' }}>
                <TableCell>Lead Information</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Assigned Broker</TableCell>
                <TableCell>Created</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id} hover>
                  {/* Lead Information */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
                        <PersonIcon fontSize="small" />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="medium">
                          {lead.fullName}
                        </Typography>
                        {lead.comment && (
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{ 
                              maxWidth: 200, 
                              overflow: 'hidden', 
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            "{lead.comment}"
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Contact */}
                  <TableCell>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                        <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Link href={`tel:${lead.phoneNumber}`} color="inherit" underline="hover">
                          <Typography variant="body2">
                            {formatPhoneNumber(lead.phoneNumber)}
                          </Typography>
                        </Link>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Link href={`mailto:${lead.emailAddress}`} color="inherit" underline="hover">
                          <Typography variant="body2">
                            {lead.emailAddress}
                          </Typography>
                        </Link>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Location */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {lead.city.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {lead.city.region}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Chip
                      label={getStatusLabel(lead.status)}
                      color={getStatusColor(lead.status) as any}
                      size="small"
                      variant="filled"
                    />
                  </TableCell>

                  {/* Assigned Broker */}
                  <TableCell>
                    {lead.assignedBroker ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <BusinessIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {lead.assignedBroker.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {lead.assignedBroker.city.name}
                          </Typography>
                        </Box>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        Not assigned
                      </Typography>
                    )}
                  </TableCell>

                  {/* Created Date */}
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(lead.createdAt)}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Summary Stats */}
      {leads.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Summary
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip label={`Total Leads: ${leads.length}`} color="primary" />
              <Chip 
                label={`Assigned: ${leads.filter(l => l.assignedBroker).length}`} 
                color="info" 
              />
              <Chip 
                label={`Unassigned: ${leads.filter(l => !l.assignedBroker).length}`} 
                color="warning" 
              />
              <Chip 
                label={`Cities: ${new Set(leads.map(l => l.city.name)).size}`} 
                color="secondary" 
              />
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default LeadsList;