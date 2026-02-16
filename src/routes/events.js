const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const eventSchema = require('../schema/eventSchema');
const { publishEvent } = require('../producer/producer');

router.post('/generate', async (req, res) => {
  try {
    const { error, value } = eventSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const event = {
      eventId: uuidv4(),
      userId: value.userId,
      eventType: value.eventType,
      timestamp: new Date().toISOString(),
      payload: value.payload || {}
    };

    await publishEvent(event);

    res.status(201).json({ eventId: event.eventId });
  } catch (err) {
    console.error('Error generating event:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

const { getEvents } = require('../store/memoryStore');

router.get('/processed', (req, res) => {
  const events = getEvents();
  res.status(200).json(events);
});

module.exports = router;
