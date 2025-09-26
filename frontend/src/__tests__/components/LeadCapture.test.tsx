import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LeadCapture from '../../components/LeadCapture';

// Mock the React Query hooks
jest.mock('../../hooks/useApi', () => ({
  useCreateLead: () => ({
    mutateAsync: jest.fn().mockResolvedValue({
      lead: { id: '1', fullName: 'Test User' },
      suggestedBrokers: []
    }),
    isLoading: false,
    error: null
  }),
  useAssignLead: () => ({
    mutateAsync: jest.fn().mockResolvedValue({
      id: '1',
      fullName: 'Test User',
      brokerOfficeId: 'broker-1'
    }),
    isLoading: false,
    error: null
  }),
  useCitiesSearch: () => ({
    data: [],
    isLoading: false,
    error: null
  }),
}));

// Mock react-toastify
jest.mock('react-toastify', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const theme = createTheme();

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });
  
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          {ui}
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('LeadCapture Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the lead capture form with all required fields', () => {
    renderWithProviders(<LeadCapture />);
    
    // Check main headings
    expect(screen.getByText('Find Your Perfect Home in Norway')).toBeInTheDocument();
    expect(screen.getByText('Connect with local real estate professionals to find your dream property')).toBeInTheDocument();
    
    // Check form fields
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    
    // Check submit button
    expect(screen.getByRole('button', { name: /find my perfect home/i })).toBeInTheDocument();
  });

  it('shows validation errors for required fields', async () => {
    renderWithProviders(<LeadCapture />);
    
    // Try to submit without filling fields
    const submitButton = screen.getByRole('button', { name: /find my perfect home/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
    });
  });

  it('validates minimum name length', async () => {
    renderWithProviders(<LeadCapture />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    fireEvent.change(nameInput, { target: { value: 'A' } });
    
    const submitButton = screen.getByRole('button', { name: /find my perfect home/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  it('displays phone number format helper text', () => {
    renderWithProviders(<LeadCapture />);
    
    expect(screen.getByText(/Norwegian format:/)).toBeInTheDocument();
    expect(screen.getByText(/\+47 4XX XXX XXX \(mobile\)/)).toBeInTheDocument();
  });

  it('allows typing in form fields', () => {
    renderWithProviders(<LeadCapture />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const phoneInput = screen.getByLabelText(/phone number/i);
    
    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    fireEvent.change(emailInput, { target: { value: 'john@example.com' } });
    fireEvent.change(phoneInput, { target: { value: '+47 12 34 56 78' } });
    
    expect(nameInput).toHaveValue('John Doe');
    expect(emailInput).toHaveValue('john@example.com');
    expect(phoneInput).toHaveValue('+47 12 34 56 78');
  });

  it('has proper form structure and accessibility', () => {
    renderWithProviders(<LeadCapture />);
    
    // Check inputs have proper labels and attributes
    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const phoneInput = screen.getByLabelText(/phone number/i);
    
    expect(nameInput).toBeRequired();
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(phoneInput).toHaveAttribute('placeholder', '+47 412 34 567');
  });

  it('renders within a card layout', () => {
    renderWithProviders(<LeadCapture />);
    
    // Check for Material-UI Card structure
    const cardContent = screen.getByText('Find Your Perfect Home in Norway').closest('.MuiCardContent-root');
    expect(cardContent).toBeInTheDocument();
  });

  it('displays proper input placeholders', () => {
    renderWithProviders(<LeadCapture />);
    
    expect(screen.getByPlaceholderText('Enter your full name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('+47 412 34 567')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('your.email@example.com')).toBeInTheDocument();
  });

  it('renders form in proper container', () => {
    renderWithProviders(<LeadCapture />);
    
    // Check for lead-form-container class
    const container = document.querySelector('.lead-form-container');
    expect(container).toBeInTheDocument();
  });
});