# Krikbuzz Live – System Architecture

## 1. Project Overview

Krikbuzz Live is a full-stack real-time cricket match centre built using React.js, Spring Boot, PostgreSQL and WebSockets.

The application provides live match updates, ball-by-ball history, predictions, leaderboard, fan chat and Ask the Match functionality.

## 2. Technology Architecture

- **Frontend:** React.js, JavaScript, HTML, CSS
- **Backend:** Java 17, Spring Boot
- **Security:** Spring Security and JWT authentication
- **Database:** PostgreSQL
- **Real-time Communication:** WebSocket
- **Build Tools:** Maven and npm

## 3. System Architecture Diagram

```mermaid
flowchart TD
    A[Fan / Admin] --> B[React Frontend]
    B -->|REST API Requests| C[Spring Boot Backend]
    B <-->|WebSocket| D[WebSocket Handler]
    C --> E[Spring Security and JWT]
    E --> F[Controllers and Services]
    F --> G[(PostgreSQL Database)]
    H[Ball Simulator] --> F
    F --> D
    D -->|Live Ball and Chat Events| B
```

## 4. Main Modules

### Authentication and Authorization
- User signup and login.
- JWT-based authentication.
- Role-based access for FAN and ADMIN.
- Server-side endpoint authorization.

### Live Match and Scoreboard
- Automated demo match simulator.
- Ball deliveries stored in PostgreSQL.
- Every delivery receives an increasing sequence number.
- Scoreboard calculates runs, wickets, overs and run rate.
- Only legal deliveries count towards overs.

### WebSocket Communication
- WebSocket endpoint: `/ws`
- Supports live ball and chat updates.
- Each ball contains a sequence number.
- Reconnecting clients provide their last received sequence number.
- Backend replays missed balls in ascending order before live updates.

### Predictions and Leaderboard
- Fans predict the next over's run bucket.
- Predictions are locked when the over starts.
- One prediction per user per over.
- Correct prediction earns 10 points.
- Adjacent prediction earns 3 points.
- Leaderboard displays user rankings.

### Fan Chat
- Real-time chat using WebSockets.
- Chat messages stored in PostgreSQL.
- Rate limiting of 5 messages per 10 seconds.
- Rule-based moderation blocks prohibited messages with HTTP 422.

### Commentary and Ask the Match
- Automatic ball commentary generated using Java rule-based logic.
- Ask the Match retrieves stored match information.
- Answers are based on available match data.
- Unsupported statistics are not invented.

## 5. Database Design

Main entities:

| Entity | Purpose |
|---|---|
| User | Stores user details, credentials and role |
| Match | Stores match information |
| Ball | Stores ball-by-ball delivery information and sequence |
| Prediction | Stores user predictions and points |
| ChatMessage | Stores fan chat messages |

### Relationships
- One match has many balls.
- One match has many predictions.
- One user can submit multiple predictions.
- One match has many chat messages.
- One user can send multiple chat messages.

## 6. Important Design Decisions and Trade-offs

### Sequence-based Reconnection
Each ball has a unique increasing sequence number within the match. The client stores its latest received sequence number. On reconnection, the backend retrieves all later balls and sends them in order.

### Persistent Storage
PostgreSQL stores users, matches, balls, predictions and chat messages so that application data is not lost when the server restarts.

### Scoreboard Calculation
Runs and wickets are calculated from stored deliveries. Overs count only legal deliveries, while run rate is calculated using total runs and legal balls.

### Rule-based AI Alternative
The current implementation uses Java rule-based commentary and data-grounded question answering instead of an external LLM API. This avoids paid API dependencies but does not provide full LLM capabilities.

### Scalability Considerations
For multiple backend instances, Redis Pub/Sub can distribute WebSocket events between instances. A load balancer, database optimization and connection management would also be required for large-scale traffic.

## 7. Future Improvements

- Redis Pub/Sub for multi-instance WebSocket broadcasting.
- LLM-powered commentary, question answering and chat moderation.
- AI-generated innings summaries.
- Push notifications for wickets.
- Progressive Web App support.
- Voice-based Ask the Match.

