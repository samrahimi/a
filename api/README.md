# Nanify Imaging API

Core API service for generating and serving AI-generated images using Google Gemini.

## Features

- **Image Generation**: Generate images from text prompts using Google Gemini Flash 2.5
- **Smart Caching**: File-system and database caching for efficient image delivery
- **Origin Validation**: Whitelist-based origin validation for security
- **Rate Limiting**: 100 requests per minute per IP address
- **Credit Management**: Automatic credit deduction and validation
- **Style Customization**: Per-site custom style instructions
- **Error Handling**: Comprehensive error handling with proper HTTP status codes

## Setup

### 1. Install Dependencies

```bash
yarn install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL`: PostgreSQL connection string
- `GEMINI_API_KEY`: Google Gemini API key
- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment (development/production)

### 3. Run Database Migrations

Ensure your PostgreSQL database is set up and migrations are run:

```bash
# From the project root
cd database
ts-node migrate.ts
```

### 4. Start the Server

Development mode with hot reload:
```bash
yarn dev
```

Production mode:
```bash
yarn build
yarn start
```

## API Endpoints

### GET /image

Generate or serve cached image.

**Query Parameters:**
- `prompt` (required): Image description
- `site_id` (required): Site identifier
- `namespace` (optional): Namespace for categorization
- `width` (optional): Image width (stored but not used for generation yet)
- `height` (optional): Image height (stored but not used for generation yet)
- `caching` (optional): Enable/disable caching (default: true)

**Example:**
```bash
curl "http://localhost:3001/image?prompt=sunset_over_mountains&site_id=my-site"
```

**Response:**
- Success: Returns PNG image with `Content-Type: image/png`
- Error: Returns JSON error object

**Status Codes:**
- `200`: Success - image returned
- `400`: Bad request - missing required parameters
- `401`: Unauthorized - invalid site_id
- `402`: Payment required - insufficient credits
- `403`: Forbidden - origin not allowed
- `429`: Too many requests - rate limit exceeded
- `500`: Internal server error

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-03T16:00:00.000Z",
  "environment": "development",
  "version": "1.0.0"
}
```

## Architecture

### Components

- **Configuration** (`src/config/`): Environment and pricing configuration
- **Middleware** (`src/middleware/`): CORS, rate limiting, error handling
- **Routes** (`src/routes/`): API endpoint handlers
- **Services** (`src/services/`): Image generation service
- **Database** (`src/db/`): Query functions and connection pool
- **Utils** (`src/utils/`): Cache management and origin validation

### Request Flow

1. Request arrives at `/image` endpoint
2. CORS middleware validates origin
3. Rate limiter checks request limit
4. Route handler validates parameters
5. Checks if image is cached
6. If cached: Serves image and increments view count
7. If not cached:
   - Validates user has credits
   - Generates image with Gemini AI
   - Saves to file system cache
   - Deducts 1 credit
   - Saves metadata to database
   - Returns generated image

### Caching Strategy

**Cache Key Format:**
```
lowercase(prompt)|siteId|namespace
```

**Cache Key Hash:**
- SHA-256 hex hash of cache key
- Used as filename: `{hash}.png`

**Cache Locations:**
- File system: `api/public/{hash}.png`
- Database: `generated_images` table

### Error Handling

The API uses custom error classes for different scenarios:
- `RecordNotFoundError`: 404
- `DuplicateRecordError`: 409
- `InsufficientCreditsError`: 402
- `DatabaseError`: 500

All errors are logged with context and return JSON responses.

## Development

### Running in Development

```bash
yarn dev
```

This starts the server with hot reload using nodemon and ts-node.

### Building for Production

```bash
yarn build
```

Compiles TypeScript to JavaScript in the `dist/` directory.

### Code Structure

```
api/
├── src/
│   ├── config/          # Configuration loader
│   ├── db/              # Database queries and pool
│   ├── middleware/      # Express middleware
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Helper utilities
│   └── index.ts         # Main server entry point
├── public/              # Cached images
├── .env.example         # Environment variables template
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md           # This file
```

## Environment Variables

See `.env.example` for all available configuration options.

## Testing

The API can be tested using:
- curl commands
- Postman/Insomnia
- Browser (for GET requests)
- Integration test suite (coming soon)

## Security

- Rate limiting: 100 requests/minute per IP
- Origin validation via whitelist
- Parameterized database queries (SQL injection prevention)
- Error messages don't leak sensitive information
- Credentials required for CORS requests

## Monitoring

All operations are logged with context:
- Request information (method, path, query, IP)
- Error details (message, stack, timestamp)
- Image generation metrics
- Cache operations

## License

Proprietary - Nanify Project