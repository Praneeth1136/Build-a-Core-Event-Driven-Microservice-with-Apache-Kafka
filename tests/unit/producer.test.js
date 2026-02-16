const { publishEvent } = require('../../src/producer/producer');
const kafka = require('../../src/config/kafka');

jest.mock('../../src/config/kafka', () => {
  const mProducer = {
    connect: jest.fn(),
    send: jest.fn(),
    disconnect: jest.fn(),
  };
  return {
    producer: jest.fn(() => mProducer),
  };
});

describe('Producer Service', () => {
  let producer;

  beforeAll(() => {
    producer = kafka.producer();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should publish an event successfully', async () => {
    const event = {
      eventId: '123',
      userId: 'user1',
      eventType: 'LOGIN',
      timestamp: '2023-01-01T00:00:00Z',
      payload: {}
    };

    producer.send.mockResolvedValue([{ topicName: 'user-activity-events', partition: 0, errorCode: 0, baseOffset: '0', logAppendTime: '-1', logStartOffset: '0' }]);

    const result = await publishEvent(event);

    expect(result).toBe(true);
    expect(producer.send).toHaveBeenCalledWith({
      topic: expect.any(String),
      messages: [
        {
          key: event.userId,
          value: JSON.stringify(event)
        }
      ]
    });
  });

  it('should throw error when publishing fails', async () => {
    const event = { eventId: '123' };
    const error = new Error('Kafka error');
    producer.send.mockRejectedValue(error);

    await expect(publishEvent(event)).rejects.toThrow('Kafka error');
  });
});
