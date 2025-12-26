# Threat Intelligence Dashboard

A production-ready full-stack application for analyzing IP addresses using threat intelligence data from AbuseIPDB and IPQualityScore.

## Features

- **IP Analysis**: Query threat intelligence for any IPv4 or IPv6 address
- **Risk Scoring**: Weighted threat score calculation with color-coded risk levels (Low/Medium/High/Critical)
- **Multiple Data Sources**: Integration with AbuseIPDB and IPQualityScore APIs
- **VPN/Proxy Detection**: Identifies VPN, proxy, and Tor exit node usage
- **Search History**: Last 10 lookups stored locally with quick re-lookup
- **Graceful Degradation**: Continues working with partial data if one API fails
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Vite for build tooling
- Context API for state management
- Jest + React Testing Library for tests

### Backend
- Node.js with Express
- TypeScript
- Zod for validation
- Jest + Supertest for tests

### Infrastructure
- Docker + Docker Compose
- ESLint + Prettier for code quality

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI and feature components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API client
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   └── __tests__/          # Frontend tests
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Environment configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   └── __tests__/          # Backend tests
│
└── docker-compose.yml      # Docker orchestration
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Docker (optional)

### API Keys

You need API keys from:
- [AbuseIPDB](https://www.abuseipdb.com/api) - Free tier available
- [IPQualityScore](https://www.ipqualityscore.com/documentation/overview) - Free tier available

### Environment Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd Checkpoint-home-task
```

2. Set up environment variables:

**Server** (`server/.env`):
```bash
NODE_ENV=development
PORT=3001
ABUSEIPDB_API_KEY=your_abuseipdb_key
IPQUALITYSCORE_API_KEY=your_ipqualityscore_key
```

**Client** (`client/.env`):
```bash
VITE_API_URL=http://localhost:3001/api
```

### Running Locally

**Backend**:
```bash
cd server
npm install
npm run dev
```

**Frontend** (in a new terminal):
```bash
cd client
npm install
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### Running with Docker

```bash
# Set environment variables
export ABUSEIPDB_API_KEY=your_key
export IPQUALITYSCORE_API_KEY=your_key

# Build and run
docker-compose up --build
```

## API Reference

### GET /api/intel

Query threat intelligence for an IP address.

**Request**:
```
GET /api/intel?ip=8.8.8.8
```

**Response**:
```json
{
  "success": true,
  "data": {
    "ip": "8.8.8.8",
    "hostname": "dns.google",
    "isp": "Google LLC",
    "country": "United States of America",
    "countryCode": "US",
    "abuseScore": 0,
    "fraudScore": 0,
    "threatScore": 0,
    "riskLevel": "low",
    "isVpn": false,
    "isProxy": false,
    "isTor": false,
    "totalReports": 0,
    "lastReportedAt": null,
    "recentReports": [],
    "dataSources": {
      "abuseipdb": { "status": "success", "responseTime": 150 },
      "ipqualityscore": { "status": "success", "responseTime": 200 }
    }
  },
  "timestamp": "2025-01-20T15:00:00Z"
}
```

**Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_IP",
    "message": "Please provide a valid IPv4 or IPv6 address"
  },
  "timestamp": "2025-01-20T15:00:00Z"
}
```

### Risk Level Thresholds

| Score Range | Risk Level | Color  |
|-------------|------------|--------|
| 0-24        | Low        | Green  |
| 25-49       | Medium     | Yellow |
| 50-79       | High       | Orange |
| 80-100      | Critical   | Red    |

The threat score is calculated as:
```
threatScore = (abuseScore * 0.4) + (fraudScore * 0.6)
```

## Running Tests

**Backend Tests**:
```bash
cd server
npm test                 # Run tests
npm run test:coverage    # Run with coverage
```

**Frontend Tests**:
```bash
cd client
npm test                 # Run tests
npm run test:coverage    # Run with coverage
```

## Code Quality

```bash
# Linting
npm run lint

# Format code
npm run format

# Type checking
npm run typecheck
```

## Architecture Decisions

### Why Context API over Redux?

For an application of this scope, Context API with useReducer provides sufficient state management without the overhead of Redux. The state is relatively simple (current result, loading state, history) and doesn't require complex middleware.

### Graceful Degradation

When one API fails or is rate-limited, the system continues to function with data from the available source. The response includes metadata about each data source's status, allowing the UI to inform users of partial data.

### Risk Score Calculation

The weighted scoring (40% AbuseIPDB, 60% IPQualityScore) prioritizes real-time fraud signals from IPQualityScore while still considering historical abuse reports from AbuseIPDB.

## License

MIT
