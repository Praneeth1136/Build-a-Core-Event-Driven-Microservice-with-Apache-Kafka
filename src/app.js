const express = require('express');
const eventsRouter = require('./routes/events');

const app = express();

app.use(express.json());

app.use('/events', eventsRouter);

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

module.exports = app;
