const kafka = require('../config/kafka');

const producer = kafka.producer();

const connectProducer = async () => {
  try {
    await producer.connect();
    console.log('Kafka Producer connected');
  } catch (error) {
    console.error('Error connecting Kafka Producer:', error);
    // Retry logic could be added here, but for now we rely on the implementation in server.js to retry or fail
    throw error;
  }
};

const publishEvent = async (event) => {
  const topic = process.env.KAFKA_TOPIC || 'user-activity-events';
  try {
    // Ensure producer is connected before sending
    // In a real app, we might want to check connection status
    
    await producer.send({
      topic,
      messages: [
        {
          key: event.userId, // Use userId as key for partitioning
          value: JSON.stringify(event)
        }
      ]
    });
    console.log(`Event published to ${topic}: ${event.eventId}`);
    return true;
  } catch (error) {
    console.error('Error publishing event:', error);
    throw error;
  }
};

const disconnectProducer = async () => {
    await producer.disconnect();
    console.log('Kafka Producer disconnected');
};

module.exports = {
  connectProducer,
  publishEvent,
  disconnectProducer
};
