const kafka = require('../config/kafka');
const { addEvent, hasEvent } = require('../store/memoryStore');

const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'user-activity-group' });

const connectConsumer = async () => {
  try {
    await consumer.connect();
    console.log('Kafka Consumer connected');
    
    await consumer.subscribe({ topic: process.env.KAFKA_TOPIC || 'user-activity-events', fromBeginning: true });
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const value = message.value.toString();
          const event = JSON.parse(value);
          
          console.log(`Received event: ${event.eventId}, User: ${event.userId}, Type: ${event.eventType}`);
          
          if (hasEvent(event.eventId)) {
            console.log(`Duplicate event detected: ${event.eventId}. Skipping.`);
            return;
          }
          
          addEvent(event);
          console.log(`Event processed and stored: ${event.eventId}`);
          
        } catch (error) {
          console.error('Error processing message:', error);
          // In a real app, we might want to pause the consumer or send to DLQ
        }
      },
    });
  } catch (error) {
    console.error('Error connecting Kafka Consumer:', error);
    throw error;
  }
};

const disconnectConsumer = async () => {
    await consumer.disconnect();
    console.log('Kafka Consumer disconnected');
};

module.exports = {
  connectConsumer,
  disconnectConsumer
};
