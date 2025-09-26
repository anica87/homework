import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  cityApi, 
  brokerApi, 
  leadApi, 
  queryKeys,
  Lead,
  CreateLeadDto,
  CreateLeadResponse 
} from '../services/queryApi';

// City Hooks
export const useCitiesSearch = (query: string, limit: number = 10, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.cities.search(query, limit),
    queryFn: () => cityApi.searchCities(query, limit),
    enabled: enabled && query.length >= 2, // Only search when query is at least 2 characters
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
};

export const useCities = () => {
  return useQuery({
    queryKey: queryKeys.cities.all,
    queryFn: cityApi.getAllCities,
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
};

export const useCity = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.cities.byId(id),
    queryFn: () => cityApi.getCityById(id),
    enabled: enabled && !!id,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useCitiesByRegion = (region: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.cities.byRegion(region),
    queryFn: () => cityApi.getCitiesByRegion(region),
    enabled: enabled && !!region,
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Broker Hooks
export const useBrokers = () => {
  return useQuery({
    queryKey: queryKeys.brokers.all,
    queryFn: brokerApi.getAllBrokers,
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useBroker = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.brokers.byId(id),
    queryFn: () => brokerApi.getBrokerById(id),
    enabled: enabled && !!id,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useBrokersByCity = (cityId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.brokers.byCity(cityId),
    queryFn: () => brokerApi.getBrokersByCity(cityId),
    enabled: enabled && !!cityId,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useBrokersByRegion = (region: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.brokers.byRegion(region),
    queryFn: () => brokerApi.getBrokersByRegion(region),
    enabled: enabled && !!region,
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

export const useBrokersSearch = (query: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.brokers.search(query),
    queryFn: () => brokerApi.searchBrokers(query),
    enabled: enabled && query.length >= 2, // Only search when query is at least 2 characters
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Lead Hooks
export const useLeads = () => {
  return useQuery({
    queryKey: queryKeys.leads.all,
    queryFn: leadApi.getAllLeads,
    staleTime: 2 * 60 * 1000, // 2 minutes (leads change more frequently)
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useLead = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.leads.byId(id),
    queryFn: () => leadApi.getLeadById(id),
    enabled: enabled && !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Mutation Hooks
export const useCreateLead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (leadData: CreateLeadDto) => leadApi.createLead(leadData),
    onSuccess: (data: CreateLeadResponse) => {
      // Invalidate and refetch leads data
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      
      // Optionally update the cache with the new lead
      queryClient.setQueryData(queryKeys.leads.byId(data.lead.id), data.lead);
    },
    onError: (error) => {
      console.error('Failed to create lead:', error);
    },
  });
};

export const useAssignLead = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ leadId, brokerOfficeId }: { leadId: string; brokerOfficeId: string }) => 
      leadApi.assignLead(leadId, brokerOfficeId),
    onSuccess: (updatedLead: Lead) => {
      // Invalidate and refetch leads data
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      
      // Update the specific lead in cache
      queryClient.setQueryData(queryKeys.leads.byId(updatedLead.id), updatedLead);
    },
    onError: (error) => {
      console.error('Failed to assign lead:', error);
    },
  });
};

// Utility hook for prefetching
export const usePrefetchCity = () => {
  const queryClient = useQueryClient();
  
  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.cities.byId(id),
      queryFn: () => cityApi.getCityById(id),
      staleTime: 30 * 60 * 1000, // 30 minutes
    });
  };
};

export const usePrefetchBroker = () => {
  const queryClient = useQueryClient();
  
  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.brokers.byId(id),
      queryFn: () => brokerApi.getBrokerById(id),
      staleTime: 15 * 60 * 1000, // 15 minutes
    });
  };
};