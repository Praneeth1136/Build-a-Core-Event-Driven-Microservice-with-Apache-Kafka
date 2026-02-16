const { v4: uuidv4 } = require('uuid');

// Set unique group ID to avoid conflict with running app and ensure we receive messages
// Must be done BEFORE requiring app or any kafka modules
process.env.KAFKA_GROUP_ID = 'test-group-' + uuidv4();
process.env.KAFKA_CLIENT_ID = 'test-client-' + uuidv4();

const request = require('supertest');
const app = require('../../src/app');

// We mock the producer to avoid needing real Kafka for this test
// BUT the user asked for "Integration tests that spin up the entire docker-compose environment".
// If this test runs INSIDE the container with real Kafka, we shouldn't mock.
// However, the standard `npm test` usually runs unit tests.
// This file is for `npm run test:integration`.

// If we are running in the container, we might want to wait for Kafka.
// But checking if we are in a container is tricky.
// Let's assume this test is running in an environment where Kafka MIGHT be available.
// If we want to test REAl Kafka, we need the real producer.

// Let's create a separate test file for REAL integration that expects Kafka.
// This file will mock it for faster feedback if run locally without Kafka.
// Actually, let's make this the REAL integration test and use a flag or separate config.

// For now, I'll write a test that EXPECTS Kafka to be running.
// This matches the requirement: "Integration tests that spin up the entire docker-compose environment".

const { connectProducer, disconnectProducer } = require('../../src/producer/producer');
const { connectConsumer, disconnectConsumer } = require('../../src/consumer/consumer');

describe('End-to-End Integration', () => {
  beforeAll(async () => {
    // Ensure we are connected
    try {
      await connectProducer();
      await connectConsumer();
    } catch (e) {
      console.warn('Skipping integration tests - Kafka not available?', e);
      // We might want to skip tests if Kafka isn't valid, but for the assignment we assume it is.
    }
  });

  afterAll(async () => {
    await disconnectProducer();
    await disconnectConsumer();
  });

  it('should publish an event and retrieve it via processed endpoint', async () => {
    const eventPayload = {
      userId: 'test-user-' + uuidv4(),
      eventType: 'LOGIN',
      payload: { browser: 'chrome' }
    };

    // 1. Publish
    const res = await request(app)
      .post('/events/generate')
      .send(eventPayload)
      .expect(201);

    const { eventId } = res.body;
    expect(eventId).toBeDefined();

    // 2. Wait for consumer to process (polling)
    // The consumer writes to memoryStore.
    // We poll the GET /events/processed endpoint.

    let found = false;
    let attempts = 0;
    const maxAttempts = 60; // 60 * 500ms = 30s

    while (!found && attempts < maxAttempts) {
      await new Promise(r => setTimeout(r, 500));
      const getRes = await request(app).get('/events/processed').expect(200);
      const events = getRes.body;
      console.log(`Attempt ${attempts}: Found ${events.length} events.`);
      
      const processedEvent = events.find(e => e.eventId === eventId);
      
      if (processedEvent) {
        found = true;
        expect(processedEvent.userId).toBe(eventPayload.userId);
        expect(processedEvent.eventType).toBe(eventPayload.eventType);
      }
      attempts++;
    }

    expect(found).toBe(true);
  }, 30000); // Increased timeout
});
