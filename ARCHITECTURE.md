# Architecture Overview

## Design Decisions

### Microservice Pattern
The service is designed as a single microservice that handles both event production and consumption. This allows for a self-contained demonstration of Kafka integration.
In a larger system, these responsibilities might be split into separate services.

### Kafka Integration
- **Producer**: Uses `kafkajs` to connect to the Kafka broker. It publishes messages to the `user-activity-events` topic.
- **Consumer**: Subscribes to the same topic as part of `user-activity-group`. This consumer group ensures that if we scale the service, messages are distributed across instances (partitions).
- **Idempotency**: The consumer maintains an in-memory set of processed `eventId`s. Before processing a message, it checks this set to prevent duplicate processing. This is crucial for ensuring exactly-once processing semantics at the application level.

### Event Schema
Events follow a strict schema:
- `eventId`: Unique identifier (UUID).
- `userId`: Identifier of the user.
- `eventType`: Type of activity (LOGIN, LOGOUT, PRODUCT_VIEW).
- `timestamp`: Creation time.
- `payload`: Flexible object for additional data.

### Data Storage
Currently, processed events are stored in-memory using a simple array. This is sufficient for the scope of this task but would be replaced by a persistent database (e.g., PostgreSQL, MongoDB) in a production environment.

## Scalability
- **Kafka**: Highly scalable message broker.
- **Service**: Can be horizontally scaled using Docker/Kubernetes. Idempotency ensures safety.

## Docker Setup
- `zookeeper`: Manages Kafka metadata.
- `kafka`: The message broker.
- `app-service`: Our Node.js application.
Health checks ensure services start in the correct dependency order.
