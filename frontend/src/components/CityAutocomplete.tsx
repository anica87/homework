import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  TextField,
  Paper,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useSearchDebounce } from '../hooks/useDebounce';
import { useCitiesSearch } from '../hooks/useApi';

import { City } from '../services/queryApi';

interface CityAutocompleteProps {
  label?: string;
  placeholder?: string;
  value?: City | null;
  onCitySelect: (city: City | null) => void;
  error?: boolean;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
}

const CityAutocomplete: React.FC<CityAutocompleteProps> = ({
  label = 'City',
  placeholder = 'Search for a city...',
  value,
  onCitySelect,
  error = false,
  helperText,
  required = false,
  disabled = false,
}) => {
  const [inputValue, setInputValue] = useState<string>(value?.name || '');
  const [isOpen, setIsOpen] = useState(false);
  const [justSelected, setJustSelected] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { debouncedSearchTerm } = useSearchDebounce(inputValue, 300);

  // Use React Query for city search
  const searchResult = useCitiesSearch(
    debouncedSearchTerm, 
    10, // limit
    debouncedSearchTerm.length >= 2 // enabled
  );
  
  const cities = useMemo(() => searchResult?.data || [], [searchResult?.data]);
  const isLoading = searchResult?.isLoading || false;

  // Handle search results
  useEffect(() => {
    // Don't open dropdown immediately after selection
    if (justSelected) {
      return;
    }
    if (debouncedSearchTerm.length >= 2 && cities.length > 0) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [debouncedSearchTerm, cities, justSelected]);

  // Handle clicks outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update input value when external value changes
  useEffect(() => {
    if (value) {
      setInputValue(value.name);
    } else if (!isOpen) {
      setInputValue('');
    }
  }, [value, isOpen]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    setInputValue(newValue);
    
    if (!newValue) {
      onCitySelect(null);
      setIsOpen(false);
    }
  };

  const handleCitySelect = (city: City) => {
    setInputValue(city.name);
    onCitySelect(city);
    setIsOpen(false);
    setJustSelected(true);
    // Remove focus from input to ensure dropdown disappears
    if (inputRef.current) {
      inputRef.current.blur();
    }
    // Reset the just selected flag after a short delay
    setTimeout(() => setJustSelected(false), 200);
  };

  const handleInputFocus = () => {
    // Don't open dropdown immediately after selection
    if (justSelected) {
      return;
    }
    if (cities.length > 0) {
      setIsOpen(true);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      // Remove focus when escape is pressed
      if (inputRef.current) {
        inputRef.current.blur();
      }
    }
  };

  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    // Small delay to allow for dropdown item clicks
    setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const showLoading = isLoading;

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <TextField
        ref={inputRef}
        fullWidth
        label={label}
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        onKeyDown={handleKeyDown}
        error={error}
        helperText={helperText}
        required={required}
        disabled={disabled}
        InputProps={{
          endAdornment: showLoading ? (
            <CircularProgress size={20} />
          ) : null,
        }}
        autoComplete="off"
      />
      
      {isOpen && (
        <Paper
          ref={dropdownRef}
          elevation={4}
          className="city-autocomplete-dropdown"
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1300,
            maxHeight: 300,
            overflow: 'auto',
            mt: 0.5,
          }}
        >
          {cities.length > 0 ? (
            <List dense>
              {cities.map((city) => (
                <ListItem
                  key={city.id}
                  button
                  className="city-autocomplete-item"
                  onClick={(event) => {
                    event.preventDefault();
                    handleCitySelect(city);
                  }}
                  onMouseDown={(event) => {
                    // Prevent input blur when clicking on dropdown item
                    event.preventDefault();
                  }}
                >
                  <LocationOnIcon 
                    sx={{ 
                      color: 'action.active', 
                      mr: 2, 
                      fontSize: 20 
                    }} 
                  />
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body1" component="span">
                          {city.name}
                        </Typography>
                        <Chip
                          label={city.postalCode}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.75rem', height: 20 }}
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {city.region} • Population: {city.population.toLocaleString()}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          ) : inputValue.length >= 2 && !showLoading ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No cities found for "{inputValue}"
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Try searching for a Norwegian city name
              </Typography>
            </Box>
          ) : inputValue.length > 0 && inputValue.length < 2 ? (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Type at least 2 characters to search
              </Typography>
            </Box>
          ) : null}
        </Paper>
      )}
    </Box>
  );
};

export default CityAutocomplete;