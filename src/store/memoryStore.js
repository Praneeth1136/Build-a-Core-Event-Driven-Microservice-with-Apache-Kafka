const processedEvents = [];
const eventIds = new Set();

const addEvent = (event) => {
  if (eventIds.has(event.eventId)) {
    return false; // Duplicate
  }
  processedEvents.push(event);
  eventIds.add(event.eventId);
  return true; // Added
};

const getEvents = () => {
  return processedEvents;
};

const hasEvent = (eventId) => {
  return eventIds.has(eventId);
};

module.exports = {
  addEvent,
  getEvents,
  hasEvent
};
