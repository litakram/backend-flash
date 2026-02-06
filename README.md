# Flash AI Maturity Audit - Backend Server

Backend service for the Flash AI Maturity Audit application. Handles audit submissions, integrates with Google Gemini API to generate AI maturity reports, and formats responses.

## Architecture

```
server/
├── index.js                 # Express server entry point
├── package.json            # Dependencies
├── .env.example            # Environment variables template
├── routes/
│   └── audit.js            # Audit submission endpoints
└── services/
    ├── gemini.js           # Gemini API integration & prompt generation
    └── reportFormatter.js   # Report parsing & formatting
```

## Features

- ✅ Receives user audit responses and personal information
- ✅ Generates multilingual (EN/FR/AR) audit prompts
- ✅ Calls Google Gemini API for report generation
- ✅ Parses and formats Gemini responses into structured reports
- ✅ CORS enabled for frontend communication
- ✅ Error handling and validation

## Prerequisites

- Node.js 16+ 
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `server` directory:

```bash
cp .env.example .env
```

Edit `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
NODE_ENV=development
```

### 3. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### POST `/api/audit/submit`

Submit audit responses and generate a report.

**Request:**
```json
{
  "answers": {
    "q1": 3,
    "q2": 5,
    ...
  },
  "personal": {
    "fullName": "John Doe",
    "companyName": "Tech Corp",
    "sector": "Technology",
    "size": "s3",
    "phone": "+1234567890",
    "email": "john@example.com"
  },
  "questions": [
    {
      "id": "q1",
      "text": { "en": "...", "fr": "...", "ar": "..." },
      "options": [...]
    }
  ],
  "language": "en"
}
```

**Response:**
```json
{
  "success": true,
  "report": {
    "executiveSummary": "...",
    "overallScore": 4,
    "strengths": [...],
    "weaknesses": [...],
    "axiAnalysis": {...},
    "roadmaps": {
      "sixMonths": [...],
      "twelveMonths": [...]
    },
    "recommendations": [...],
    "generatedAt": "2024-02-05T10:00:00Z"
  }
}
```

### GET `/api/audit/status`

Health check for the audit service.

**Response:**
```json
{
  "status": "ok",
  "message": "Audit service is running"
}
```

### GET `/health`

Server health check.

**Response:**
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

## Report Structure

The generated report includes:

- **Executive Summary** - High-level overview of company's AI maturity
- **Overall Score** - 1-5 scale rating
- **Strengths** - 3-4 key strengths identified
- **Weaknesses** - 3-4 areas for improvement
- **Axis Analysis** - Detailed breakdown by 6 axes:
  - Strategy
  - Data
  - Technologies
  - Governance & Ethics
  - Culture & People
  - Infrastructure
- **6-Month Roadmap** - Quick wins achievable in 6 months
- **12-Month Roadmap** - Medium-term initiatives
- **Key Recommendations** - Top 5 prioritized actions

## Multilingual Support

The server automatically generates reports in the requested language:
- **English** (`en`)
- **French** (`fr`)
- **Arabic** (`ar`)

Gemini prompts are dynamically built with industry-specific, language-appropriate content.

## Error Handling

### Common Errors

| Status | Error | Solution |
|--------|-------|----------|
| 400 | Missing required fields | Ensure `answers`, `personal`, `questions` are provided |
| 400 | Missing email or fullName | Validate personal information |
| 500 | Gemini API error | Check API key and quota |
| 500 | Internal server error | Check server logs |

## Future Enhancements

- [ ] MongoDB integration for storing audit submissions
- [ ] Email notifications to users
- [ ] Report export (PDF, PPTX)
- [ ] Audit history and tracking
- [ ] Advanced analytics dashboard
- [ ] Custom branding support
- [ ] Webhook integrations

## Development

### Debugging

Enable detailed logging:
```bash
NODE_ENV=development npm run dev
```

### Testing API Locally

```bash
curl -X POST http://localhost:5000/api/audit/submit \
  -H "Content-Type: application/json" \
  -d @sample-request.json
```

## Deployment

### Railway / Heroku / Vercel

1. Set environment variables:
   - `GEMINI_API_KEY=...`
   - `PORT=5000`

2. Deploy:
   ```bash
   git push heroku main
   ```

### Docker

Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t flash-audit-backend .
docker run -p 5000:5000 -e GEMINI_API_KEY=xxx flash-audit-backend
```

## Support

For issues or questions:
1. Check the logs
2. Verify API key is valid
3. Ensure frontend is sending correct data format
4. Check CORS is enabled

---

**Notes:**
- Keep your Gemini API key secure - never commit it
- The server expects exact data format from frontend
- Reports are generated on-demand (no caching)
- Consider adding rate limiting for production
