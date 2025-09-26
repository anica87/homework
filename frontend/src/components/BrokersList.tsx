import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { BrokerOffice } from '../services/queryApi';
import { useBrokers, useCities } from '../hooks/useApi';
import BrokerCard from './BrokerCard';

const BrokersList: React.FC = () => {
  const [filteredBrokers, setFilteredBrokers] = useState<BrokerOffice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');

  // Use React Query hooks
  const { 
    data: brokers = [], 
    isLoading: brokersLoading, 
    error: brokersError 
  } = useBrokers();
  
  const { 
    data: cities = [], 
    isLoading: citiesLoading 
  } = useCities();

  const loading = brokersLoading || citiesLoading;
  const error = brokersError;

  // Filter brokers when dependencies change
  useEffect(() => {
    let filtered = [...brokers];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (broker) =>
          broker.name.toLowerCase().includes(term) ||
          broker.description.toLowerCase().includes(term) ||
          broker.city.name.toLowerCase().includes(term) ||
          broker.city.region.toLowerCase().includes(term)
      );
    }

    // Filter by city
    if (selectedCity) {
      filtered = filtered.filter((broker) => broker.city.id === selectedCity);
    }

    // Filter by region
    if (selectedRegion) {
      filtered = filtered.filter((broker) => broker.city.region === selectedRegion);
    }

    setFilteredBrokers(filtered);
  }, [brokers, searchTerm, selectedCity, selectedRegion]);

  // Show error toast when there's an error
  useEffect(() => {
    if (error) {
      toast.error('Failed to load broker offices');
    }
  }, [error]);

  const getUniqueRegions = () => {
    const regions = cities.map((city) => city.region);
    return Array.from(new Set(regions)).sort();
  };

  const getCitiesInRegion = () => {
    if (selectedRegion) {
      return cities.filter((city) => city.region === selectedRegion);
    }
    return cities;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCity('');
    setSelectedRegion('');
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
        Failed to load broker offices. Please try again.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Typography variant="h4" gutterBottom>
        Broker Offices
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Discover real estate professionals across Norway
      </Typography>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Find Broker Offices
          </Typography>
          
          <Grid container spacing={2}>
            {/* Search */}
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Search"
                placeholder="Search by name, city, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>

            {/* Region Filter */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Region</InputLabel>
                <Select
                  value={selectedRegion}
                  label="Region"
                  onChange={(e) => {
                    setSelectedRegion(e.target.value);
                    setSelectedCity(''); // Reset city when region changes
                  }}
                >
                  <MenuItem value="">All Regions</MenuItem>
                  {getUniqueRegions().map((region) => (
                    <MenuItem key={region} value={region}>
                      {region}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* City Filter */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>City</InputLabel>
                <Select
                  value={selectedCity}
                  label="City"
                  onChange={(e) => setSelectedCity(e.target.value)}
                  disabled={!selectedRegion && cities.length > 20} // Disable if too many cities
                >
                  <MenuItem value="">All Cities</MenuItem>
                  {getCitiesInRegion().map((city) => (
                    <MenuItem key={city.id} value={city.id}>
                      {city.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Active Filters & Results Count */}
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary">
              {filteredBrokers.length} broker office{filteredBrokers.length !== 1 ? 's' : ''} found
            </Typography>
            
            {(searchTerm || selectedCity || selectedRegion) && (
              <>
                <Typography variant="body2" color="text.secondary">•</Typography>
                <Chip
                  label="Clear filters"
                  size="small"
                  onClick={clearFilters}
                  color="secondary"
                  variant="outlined"
                />
              </>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Results */}
      {filteredBrokers.length === 0 ? (
        <Card>
          <CardContent>
            <Typography variant="h6" align="center" color="text.secondary">
              No broker offices found
            </Typography>
            <Typography variant="body2" align="center" color="text.secondary" sx={{ mt: 1 }}>
              Try adjusting your search criteria or clear the filters
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredBrokers.map((broker) => (
            <Grid item xs={12} md={6} lg={4} key={broker.id}>
              <BrokerCard broker={broker} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Summary Statistics */}
      {brokers.length > 0 && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Statistics
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Total Offices: ${brokers.length}`} color="primary" />
              <Chip 
                label={`Regions: ${getUniqueRegions().length}`} 
                color="secondary" 
              />
              <Chip 
                label={`Cities: ${cities.length}`} 
                color="info" 
              />
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default BrokersList;