import React from 'react';
import { NavLink } from 'react-router-dom';
import { Tabs, Tab, Box } from '@mui/material';
import { useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const location = useLocation();
  
  const getTabValue = () => {
    switch (location.pathname) {
      case '/':
        return 0;
      case '/leads':
        return 1;
      case '/brokers':
        return 2;
      default:
        return 0;
    }
  };

  return (
    <Box role="navigation" sx={{ borderBottom: 1, borderColor: 'divider', backgroundColor: 'white' }}>
      <Tabs 
        value={getTabValue()} 
        aria-label="navigation tabs"
        sx={{ px: 2 }}
      >
        <Tab 
          label="Lead Capture" 
          component={NavLink} 
          to="/" 
          sx={{ textTransform: 'none' }}
        />
        <Tab 
          label="All Leads" 
          component={NavLink} 
          to="/leads" 
          sx={{ textTransform: 'none' }}
        />
        <Tab 
          label="Broker Offices" 
          component={NavLink} 
          to="/brokers" 
          sx={{ textTransform: 'none' }}
        />
      </Tabs>
    </Box>
  );
};

export default Navigation;