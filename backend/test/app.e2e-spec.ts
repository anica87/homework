import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Norwegian Property Lead Capture (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Health Check', () => {
    it('/ (GET) - should return application info', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body).toHaveProperty('version');
        });
    });
  });

  describe('Cities API', () => {
    it('/cities (GET) - should return list of cities', () => {
      return request(app.getHttpServer())
        .get('/cities')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('/cities/search (GET) - should search cities by query', () => {
      return request(app.getHttpServer())
        .get('/cities/search?q=Oslo')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('Brokers API', () => {
    it('/brokers (GET) - should return list of brokers', () => {
      return request(app.getHttpServer())
        .get('/brokers')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('/brokers/nearby (GET) - should find brokers by location', () => {
      return request(app.getHttpServer())
        .get('/brokers/nearby?lat=59.9139&lng=10.7522&radius=50')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('Leads API', () => {
    it('/leads (POST) - should create a new lead', () => {
      const createLeadDto = {
        fullName: 'Test User',
        email: 'test@example.com',
        phoneNumber: '+47 12 34 56 78',
        message: 'Looking for a property in Oslo',
        propertyType: 'apartment',
        budget: 5000000,
        location: 'Oslo',
        latitude: 59.9139,
        longitude: 10.7522,
      };

      return request(app.getHttpServer())
        .post('/leads')
        .send(createLeadDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('lead');
          expect(res.body).toHaveProperty('suggestedBrokers');
          expect(res.body.lead).toHaveProperty('id');
        });
    });

    it('/leads (GET) - should return list of leads', () => {
      return request(app.getHttpServer())
        .get('/leads')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});