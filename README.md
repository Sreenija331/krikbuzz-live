# 🏏 Krikbuzz Live – Real-Time Cricket Match Centre

## Overview
Krikbuzz Live is a full-stack real-time cricket match application that provides live scores, ball-by-ball updates, predictions, leaderboard, fan chat and Ask the Match functionality.

## Tech Stack
**Frontend:** React.js, JavaScript, HTML, CSS  
**Backend:** Java, Spring Boot, Spring Security  
**Database:** PostgreSQL  
**Real-time Communication:** WebSockets  
**Authentication:** JWT

## Features
- User signup and login with JWT authentication.
- Role-based access for FAN and ADMIN.
- Always-live demo cricket match simulator.
- Real-time scoreboard and ball-by-ball updates.
- WebSocket connection with missed-ball replay using sequence numbers.
- Over predictions and live leaderboard.
- Real-time fan chat with moderation and rate limiting.
- Automatic ball commentary.
- Ask the Match using stored match data.
- Responsive mobile-friendly interface.

## Project Structure
```text
krikbuzz-live/
├── src/                  # Spring Boot backend source
├── .mvn/
├── pom.xml
├── mvnw
├── mvnw.cmd
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── webpack.config.js
├── README.md
└── ARCHITECTURE.md
```

## Prerequisites
- Java 17 or the Java version configured in the project
- Maven (or Maven Wrapper)
- Node.js and npm
- PostgreSQL

## Backend Setup
1. Clone the repository.
2. Configure your PostgreSQL database.
3. Configure database credentials using environment variables or your local application configuration.
4. Run:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

Backend runs at:
`http://localhost:8080`

## Frontend Setup
Open another terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs at the port configured in webpack.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/signup | User registration |
| POST | /api/auth/login | User login |
| GET | /api/matches | Get matches |
| GET | /api/matches/{id}/balls?since=0 | Ball history |
| POST | /api/matches/{id}/predictions | Submit prediction |
| GET | /api/matches/{id}/leaderboard | Leaderboard |
| POST | /api/matches/{id}/chat | Send chat message |
| POST | /api/matches/{id}/ask | Ask the match |
| POST | /api/matches/{id}/simulate | Admin-only ball simulation |

WebSocket: `/ws?matchId=demo&since={seq}`

## Test Accounts

Admin:
- Email: suchisriram@gmail.com
- Password: Suchi@123

Fan:
- Email: test@gmail.com
- Password: Test@123

Use dedicated test accounts. Never publish personal credentials.

## Feature Status
- Authentication and role-based access: Implemented.
- Live feed and scoreboard: Implemented.
- WebSocket live updates and reconnect replay: Implemented.
- Predictions and leaderboard: Implemented.
- Fan chat and moderation: Implemented.
- Rate-limit enforcement: Implemented; sixth-request rejection needs final verification.
- Commentary and Ask the Match: Implemented using rule-based Java logic.
- Responsive UI and accessibility basics: Implemented.

## AI Usage
The current commentary and Ask the Match features use rule-based Java logic and stored match data. Answers are restricted to available match information, and unavailable statistics are not invented.

No paid LLM API is required by the current implementation.

## Security
- JWT-based authentication.
- Server-side role authorization.
- Database credentials and secrets must be configured locally and must not be committed to GitHub.

## Author
Sriram Sreenija

