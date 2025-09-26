import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

// Mock the React Query hooks
jest.mock('../hooks/useApi', () => ({
  useCitiesSearch: jest.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
  useCreateLead: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
    error: null,
  })),
  useAssignLead: jest.fn(() => ({
    mutateAsync: jest.fn().mockResolvedValue({
      id: '1',
      fullName: 'Test User',
      brokerOfficeId: 'broker-1'
    }),
    isLoading: false,
    error: null,
  })),
  useBrokers: jest.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
  useLeads: jest.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useCities: jest.fn(() => ({
    data: [],
    isLoading: false,
    error: null,
  })),
}));

const theme = createTheme();

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          {ui}
          <ToastContainer />
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    renderWithProviders(<App />);
    expect(screen.getByText('Plyo - Norwegian Property Leads')).toBeInTheDocument();
  });

  it('displays the main navigation', () => {
    renderWithProviders(<App />);
    
    expect(screen.getByText('Lead Capture')).toBeInTheDocument();
    expect(screen.getByText('All Leads')).toBeInTheDocument();
    expect(screen.getByText('Broker Offices')).toBeInTheDocument();
  });

  it('displays the app bar with correct title', () => {
    renderWithProviders(<App />);
    
    expect(screen.getByText('Plyo - Norwegian Property Leads')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('displays the footer', () => {
    renderWithProviders(<App />);
    
    expect(screen.getByText(/© 2024 Plyo - Norwegian Property Lead Capture System/)).toBeInTheDocument();
  });

  it('renders the lead capture form on the default route', () => {
    renderWithProviders(<App />);
    
    // Check for elements that would be in LeadCapture component
    expect(screen.getByText('Find Your Perfect Home in Norway')).toBeInTheDocument();
  });

  it('has accessible navigation elements', () => {
    renderWithProviders(<App />);
    
    const navigation = screen.getByRole('navigation');
    expect(navigation).toBeInTheDocument();
    
    const mainContent = screen.getByRole('main');
    expect(mainContent).toBeInTheDocument();
  });

  it('displays home icon in app bar', () => {
    renderWithProviders(<App />);
    
    const homeIcon = screen.getByTestId('HomeIcon');
    expect(homeIcon).toBeInTheDocument();
  });
});