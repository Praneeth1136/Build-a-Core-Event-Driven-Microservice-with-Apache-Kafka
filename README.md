# Kafka Microservice

A foundational microservice that acts as both an Apache Kafka producer and consumer, built with Node.js, Express, and KafkaJS.

## Features

- **Producer**: Publishes `UserEvent` messages to a Kafka topic.
- **Consumer**: Consumes messages and stores them in an in-memory data structure.
- **Idempotency**: Ensures events are processed and stored only once.
- **API**: 
    - `POST /events/generate`: Generate and publish an event.
    - `GET /events/processed`: Retrieve processed events.
- **Dockerized**: Full environment with Kafka and Zookeeper managed via Docker Compose.

## Prerequisites

- Docker and Docker Compose
- Node.js (v18+) (optional, for local development)

## Setup and Running

1.  **Clone the repository** (if you haven't already).
2.  **Start the services**:
    ```bash
    docker-compose up --build
    ```
    This will start Zookeeper, Kafka, and the App Service.

3.  **Verify services are running**:
    All 3 containers should be in `Up (healthy)` state.

## API Usage

### Generate Event (Producer)

**Request:**
```bash
curl -X POST http://localhost:3000/events/generate \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "eventType": "LOGIN",
    "payload": { "device": "mobile" }
  }'
```

**Response:**
```json
{
  "eventId": "uuid-string"
}
```

### Get Processed Events (Consumer)

**Request:**
```bash
curl http://localhost:3000/events/processed
```

**Response:**
```json
[
  {
    "eventId": "uuid-string",
    "userId": "user-123",
    "eventType": "LOGIN",
    "timestamp": "...",
    "payload": { "device": "mobile" }
  }
]
```

## Testing

### Unit Tests
Run the unit tests (mocks Kafka):
```bash
npm test
```
Or via Docker:
```bash
docker-compose exec app-service npm test
```

### Integration Tests
Run the integration tests (requires functional Kafka environment):
1.  Ensure the stack is running: `docker-compose up -d`
2.  Run the test:
    ```bash
    docker-compose exec app-service npm run test:integration
    ```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for details.
