import { httpClient } from './httpClient';

// Types (keeping the same interfaces)
export interface City {
  id: string;
  name: string;
  region: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  population: number;
  createdAt: string;
  updatedAt: string;
}

export interface BrokerOffice {
  id: string;
  name: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  websiteUrl: string;
  latitude: number;
  longitude: number;
  isActive: boolean;
  city: City;
  createdAt: string;
  updatedAt: string;
}

export interface Lead {
  id: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  comment?: string;
  status: 'new' | 'assigned' | 'contacted' | 'qualified' | 'closed';
  city: City;
  assignedBroker?: BrokerOffice;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadDto {
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  cityId: string;
  comment?: string;
}

export interface CreateLeadResponse {
  lead: Lead;
  suggestedBrokers: BrokerOffice[];
}

// API Functions for React Query
export const cityApi = {
  searchCities: (query: string, limit: number = 10): Promise<City[]> =>
    httpClient.get<City[]>('/api/cities/search', { 
      q: query, 
      limit: limit.toString() 
    }),

  getAllCities: (): Promise<City[]> =>
    httpClient.get<City[]>('/api/cities'),

  getCityById: (id: string): Promise<City> =>
    httpClient.get<City>(`/api/cities/${id}`),

  getCitiesByRegion: (region: string): Promise<City[]> =>
    httpClient.get<City[]>(`/api/cities/region/${encodeURIComponent(region)}`),
};

export const brokerApi = {
  getAllBrokers: (): Promise<BrokerOffice[]> =>
    httpClient.get<BrokerOffice[]>('/api/brokers'),

  getBrokerById: (id: string): Promise<BrokerOffice> =>
    httpClient.get<BrokerOffice>(`/api/brokers/${id}`),

  getBrokersByCity: (cityId: string): Promise<BrokerOffice[]> =>
    httpClient.get<BrokerOffice[]>(`/api/brokers/city/${cityId}`),

  getBrokersByRegion: (region: string): Promise<BrokerOffice[]> =>
    httpClient.get<BrokerOffice[]>(`/api/brokers/region/${encodeURIComponent(region)}`),

  searchBrokers: (query: string): Promise<BrokerOffice[]> =>
    httpClient.get<BrokerOffice[]>('/api/brokers/search', { q: query }),
};

export const leadApi = {
  createLead: (leadData: CreateLeadDto): Promise<CreateLeadResponse> =>
    httpClient.post<CreateLeadResponse>('/api/leads', leadData),

  assignLead: (leadId: string, brokerOfficeId: string): Promise<Lead> =>
    httpClient.patch<Lead>(`/api/leads/${leadId}/assign`, { brokerOfficeId }),

  getAllLeads: (): Promise<Lead[]> =>
    httpClient.get<Lead[]>('/api/leads'),

  getLeadById: (id: string): Promise<Lead> =>
    httpClient.get<Lead>(`/api/leads/${id}`),
};

// React Query Keys - for better cache management
export const queryKeys = {
  cities: {
    all: ['cities'] as const,
    search: (query: string, limit?: number) => ['cities', 'search', query, limit] as const,
    byId: (id: string) => ['cities', 'byId', id] as const,
    byRegion: (region: string) => ['cities', 'byRegion', region] as const,
  },
  brokers: {
    all: ['brokers'] as const,
    search: (query: string) => ['brokers', 'search', query] as const,
    byId: (id: string) => ['brokers', 'byId', id] as const,
    byCity: (cityId: string) => ['brokers', 'byCity', cityId] as const,
    byRegion: (region: string) => ['brokers', 'byRegion', region] as const,
  },
  leads: {
    all: ['leads'] as const,
    byId: (id: string) => ['leads', 'byId', id] as const,
  },
} as const;