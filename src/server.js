const app = require('./app');
const { connectProducer, disconnectProducer } = require('./producer/producer');
const { connectConsumer, disconnectConsumer } = require('./consumer/consumer');
const dotenv = require('dotenv');

dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectProducer();
    await connectConsumer();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await disconnectProducer();
  await disconnectConsumer();
  process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing HTTP server');
    await disconnectProducer();
    await disconnectConsumer();
    process.exit(0);
});
