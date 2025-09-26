import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Container, AppBar, Toolbar, Typography, Box } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import LeadCapture from './components/LeadCapture';
import LeadsList from './components/LeadsList';
import BrokersList from './components/BrokersList';
import Navigation from './components/Navigation';

function App() {
  return (
    <div className="App">
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#1976d2' }}>
        <Toolbar>
          <HomeIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Plyo - Norwegian Property Leads
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Navigation />
      
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }} role="main">
        <Routes>
          <Route path="/" element={<LeadCapture />} />
          <Route path="/leads" element={<LeadsList />} />
          <Route path="/brokers" element={<BrokersList />} />
        </Routes>
      </Container>
      
      <Box 
        component="footer" 
        sx={{ 
          mt: 8, 
          py: 3, 
          backgroundColor: '#f5f5f5', 
          textAlign: 'center',
          borderTop: '1px solid #e0e0e0'
        }}
      >
        <Typography variant="body2" color="text.secondary">
          © 2024 Plyo - Norwegian Property Lead Capture System
        </Typography>
      </Box>
    </div>
  );
}

export default App;