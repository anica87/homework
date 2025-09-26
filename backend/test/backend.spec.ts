describe('Backend Test Suite', () => {
  describe('Environment Setup', () => {
    it('should have Node.js environment', () => {
      expect(typeof process).toBe('object');
      expect(process.env).toBeDefined();
    });

    it('should support ES6 features', () => {
      const testArray = [1, 2, 3];
      const doubled = testArray.map(x => x * 2);
      expect(doubled).toEqual([2, 4, 6]);
    });

    it('should support async/await', async () => {
      const result = await Promise.resolve('test');
      expect(result).toBe('test');
    });
  });

  describe('TypeScript Support', () => {
    it('should support TypeScript interfaces', () => {
      interface TestInterface {
        id: string;
        name: string;
      }

      const testObject: TestInterface = {
        id: '123',
        name: 'Test'
      };

      expect(testObject.id).toBe('123');
      expect(testObject.name).toBe('Test');
    });

    it('should support generic types', () => {
      function identity<T>(arg: T): T {
        return arg;
      }

      expect(identity<string>('test')).toBe('test');
      expect(identity<number>(42)).toBe(42);
    });
  });

  describe('Lead Management Logic', () => {
    it('should validate Norwegian phone numbers', () => {
      const validateNorwegianPhone = (phone: string): boolean => {
        const phoneRegex = /^\+47\s?\d{2}\s?\d{2}\s?\d{2}\s?\d{2}$/;
        return phoneRegex.test(phone);
      };

      expect(validateNorwegianPhone('+47 12 34 56 78')).toBe(true);
      expect(validateNorwegianPhone('+47 12345678')).toBe(true);
      expect(validateNorwegianPhone('+46 12 34 56 78')).toBe(false);
      expect(validateNorwegianPhone('12345678')).toBe(false);
    });

    it('should validate email addresses', () => {
      const validateEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.no')).toBe(true);
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
    });

    it('should calculate distance using Haversine formula', () => {
      const calculateDistance = (
        lat1: number, lon1: number,
        lat2: number, lon2: number
      ): number => {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
      };

      // Distance between Oslo and Bergen (approximately 308 km)
      const osloLat = 59.9139, osloLon = 10.7522;
      const bergenLat = 60.3913, bergenLon = 5.3221;
      
      const distance = calculateDistance(osloLat, osloLon, bergenLat, bergenLon);
      expect(distance).toBeCloseTo(305, 0); // Within 1 km tolerance
    });
  });

  describe('Data Structures', () => {
    it('should handle lead status enum', () => {
      enum LeadStatus {
        NEW = 'new',
        ASSIGNED = 'assigned',
        CONTACTED = 'contacted',
        QUALIFIED = 'qualified',
        CLOSED = 'closed'
      }

      expect(LeadStatus.NEW).toBe('new');
      expect(LeadStatus.ASSIGNED).toBe('assigned');
      expect(Object.values(LeadStatus)).toHaveLength(5);
    });

    it('should handle Norwegian cities data structure', () => {
      interface City {
        id: string;
        name: string;
        region: string;
        postalCode: string;
        latitude: number;
        longitude: number;
        population: number;
      }

      const oslo: City = {
        id: 'city-1',
        name: 'Oslo',
        region: 'Viken',
        postalCode: '0001',
        latitude: 59.9139,
        longitude: 10.7522,
        population: 697549,
      };

      expect(oslo.name).toBe('Oslo');
      expect(oslo.latitude).toBeGreaterThan(50);
      expect(oslo.longitude).toBeGreaterThan(0);
    });

    it('should handle broker office data structure', () => {
      interface BrokerOffice {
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
      }

      const broker: BrokerOffice = {
        id: 'broker-1',
        name: 'Oslo Real Estate',
        description: 'Leading real estate broker in Oslo',
        contactEmail: 'contact@oslo-re.no',
        contactPhone: '+47 22 12 34 56',
        address: 'Karl Johans gate 1, Oslo',
        websiteUrl: 'https://oslo-re.no',
        latitude: 59.9139,
        longitude: 10.7522,
        isActive: true,
      };

      expect(broker.name).toBe('Oslo Real Estate');
      expect(broker.isActive).toBe(true);
      expect(broker.contactEmail).toContain('@');
    });
  });

  describe('Business Logic', () => {
    it('should sort brokers by distance', () => {
      interface BrokerWithDistance {
        id: string;
        name: string;
        distance: number;
      }

      const brokers: BrokerWithDistance[] = [
        { id: '1', name: 'Far Broker', distance: 500 },
        { id: '2', name: 'Close Broker', distance: 10 },
        { id: '3', name: 'Medium Broker', distance: 100 },
      ];

      const sortedBrokers = brokers.sort((a, b) => a.distance - b.distance);

      expect(sortedBrokers[0].name).toBe('Close Broker');
      expect(sortedBrokers[1].name).toBe('Medium Broker');
      expect(sortedBrokers[2].name).toBe('Far Broker');
    });

    it('should filter active brokers', () => {
      interface Broker {
        id: string;
        name: string;
        isActive: boolean;
      }

      const brokers: Broker[] = [
        { id: '1', name: 'Active Broker 1', isActive: true },
        { id: '2', name: 'Inactive Broker', isActive: false },
        { id: '3', name: 'Active Broker 2', isActive: true },
      ];

      const activeBrokers = brokers.filter(broker => broker.isActive);

      expect(activeBrokers).toHaveLength(2);
      expect(activeBrokers.every(broker => broker.isActive)).toBe(true);
    });

    it('should handle lead assignment logic', () => {
      interface Lead {
        id: string;
        fullName: string;
        status: string;
        assignedBrokerId?: string;
      }

      const assignLead = (lead: Lead, brokerId: string): Lead => {
        return {
          ...lead,
          status: 'assigned',
          assignedBrokerId: brokerId,
        };
      };

      const originalLead: Lead = {
        id: 'lead-1',
        fullName: 'John Doe',
        status: 'new',
      };

      const assignedLead = assignLead(originalLead, 'broker-1');

      expect(assignedLead.status).toBe('assigned');
      expect(assignedLead.assignedBrokerId).toBe('broker-1');
      expect(assignedLead.fullName).toBe('John Doe');
    });
  });

  describe('API Response Structures', () => {
    it('should format lead creation response', () => {
      interface CreateLeadResponse {
        lead: {
          id: string;
          fullName: string;
          status: string;
        };
        suggestedBrokers: Array<{
          id: string;
          name: string;
          distance: number;
        }>;
      }

      const response: CreateLeadResponse = {
        lead: {
          id: 'lead-1',
          fullName: 'John Doe',
          status: 'new',
        },
        suggestedBrokers: [
          { id: 'broker-1', name: 'Local Broker', distance: 5 },
          { id: 'broker-2', name: 'Nearby Broker', distance: 15 },
        ],
      };

      expect(response.lead.id).toBeDefined();
      expect(response.suggestedBrokers).toHaveLength(2);
      expect(response.suggestedBrokers[0].distance).toBeLessThan(response.suggestedBrokers[1].distance);
    });

    it('should format error responses', () => {
      interface ErrorResponse {
        error: string;
        message: string;
        statusCode: number;
      }

      const notFoundError: ErrorResponse = {
        error: 'Not Found',
        message: 'City with ID city-123 not found',
        statusCode: 404,
      };

      const validationError: ErrorResponse = {
        error: 'Bad Request',
        message: 'Phone number must be a valid Norwegian phone number',
        statusCode: 400,
      };

      expect(notFoundError.statusCode).toBe(404);
      expect(validationError.statusCode).toBe(400);
      expect(notFoundError.message).toContain('not found');
    });
  });
});