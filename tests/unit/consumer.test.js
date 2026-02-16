const { addEvent, getEvents, hasEvent } = require('../../src/store/memoryStore');

describe('Memory Store & Idempotency', () => {
  const event1 = { eventId: '1', userId: 'u1', eventType: 'LOGIN' };
  const event2 = { eventId: '2', userId: 'u2', eventType: 'LOGOUT' };

  beforeEach(() => {
    // Reset store - since it's a module with state, we might need a way to clear it or just test logic
    // For this simple test, we can rely on unique IDs or check if we can export a clear function.
    // Given the current implementation, we can't easily clear without modifying the module.
    // So we will use unique IDs for each test or restart the process.
    // Ideally, the store should be a class instance or have a clear method.
    // For now, I'll assume we can just test the logic with new IDs.
  });

  it('should add an event if it does not exist', () => {
    const isAdded = addEvent(event1);
    expect(isAdded).toBe(true);
    expect(hasEvent(event1.eventId)).toBe(true);
    expect(getEvents()).toContainEqual(event1);
  });

  it('should not add duplicate event', () => {
    addEvent(event1); // Ensure it's there
    const isAdded = addEvent(event1);
    expect(isAdded).toBe(false);
    
    // Check count
    const count = getEvents().filter(e => e.eventId === event1.eventId).length;
    expect(count).toBe(1);
  });

  it('should handle multiple unique events', () => {
    addEvent(event2);
    expect(hasEvent(event2.eventId)).toBe(true);
    expect(getEvents()).toContainEqual(event2);
  });
});
