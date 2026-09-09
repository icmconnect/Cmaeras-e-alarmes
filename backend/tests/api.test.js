// backend/tests/api.test.js
const request = require('supertest');
const { app } = require('../src/app');
const mongoose = require('mongoose');

describe('API Tests', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/connectid_test');
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Health Check', () => {
    it('should return status ok', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);
      
      expect(res.body.status).toBe('ok');
      expect(res.body.environment).toBe('development');
    });
  });

  describe('Authentication', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@connectid.com',
          password: 'Test123!@#'
        })
        .expect(201);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('test@connectid.com');
      expect(res.body.data.token).toBeDefined();
    });

    it('should login successfully', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@connectid.com',
          password: 'Test123!@#'
        })
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });
  });

  describe('Cameras', () => {
    let token;

    beforeAll(async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@connectid.com',
          password: 'Test123!@#'
        });
      token = res.body.data.token;
    });

    it('should list cameras', async () => {
      const res = await request(app)
        .get('/api/cameras')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
