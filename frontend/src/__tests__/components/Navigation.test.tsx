import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Navigation from '../../components/Navigation';

const theme = createTheme();

const renderWithProviders = (ui: React.ReactElement, initialPath = '/') => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ThemeProvider theme={theme}>
        {ui}
      </ThemeProvider>
    </MemoryRouter>
  );
};

describe('Navigation Component', () => {
  it('renders all navigation tabs', () => {
    renderWithProviders(<Navigation />);
    
    expect(screen.getByText('Lead Capture')).toBeInTheDocument();
    expect(screen.getByText('All Leads')).toBeInTheDocument();
    expect(screen.getByText('Broker Offices')).toBeInTheDocument();
  });

  it('renders with proper ARIA label', () => {
    renderWithProviders(<Navigation />);
    
    const tabs = screen.getByRole('tablist', { name: /navigation tabs/i });
    expect(tabs).toBeInTheDocument();
  });

  it('has correct number of tabs', () => {
    renderWithProviders(<Navigation />);
    
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
  });

  it('sets correct active tab for home route', () => {
    renderWithProviders(<Navigation />, '/');
    
    const leadCaptureTab = screen.getByRole('tab', { name: /lead capture/i });
    expect(leadCaptureTab).toHaveAttribute('aria-selected', 'true');
  });

  it('sets correct active tab for leads route', () => {
    renderWithProviders(<Navigation />, '/leads');
    
    const allLeadsTab = screen.getByRole('tab', { name: /all leads/i });
    expect(allLeadsTab).toHaveAttribute('aria-selected', 'true');
  });

  it('sets correct active tab for brokers route', () => {
    renderWithProviders(<Navigation />, '/brokers');
    
    const brokersTab = screen.getByRole('tab', { name: /broker offices/i });
    expect(brokersTab).toHaveAttribute('aria-selected', 'true');
  });

  it('defaults to first tab for unknown routes', () => {
    renderWithProviders(<Navigation />, '/unknown');
    
    const leadCaptureTab = screen.getByRole('tab', { name: /lead capture/i });
    expect(leadCaptureTab).toHaveAttribute('aria-selected', 'true');
  });

  it('renders all tabs as interactive elements', () => {
    renderWithProviders(<Navigation />);
    
    const leadCaptureTab = screen.getByRole('tab', { name: /lead capture/i });
    const allLeadsTab = screen.getByRole('tab', { name: /all leads/i });
    const brokersTab = screen.getByRole('tab', { name: /broker offices/i });
    
    expect(leadCaptureTab).toBeInTheDocument();
    expect(allLeadsTab).toBeInTheDocument();
    expect(brokersTab).toBeInTheDocument();
  });

  it('renders with proper navigation container', () => {
    renderWithProviders(<Navigation />);
    
    const tablist = screen.getByRole('tablist');
    expect(tablist).toBeInTheDocument();
  });
});