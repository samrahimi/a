# Nanify Imaging Service

> **Status:** ✅ MVP Complete | Production Ready

A declarative generative imaging service that allows developers to generate and transform images using simple HTML-style tags or a straightforward API. Built with modern technologies and designed for scalability.

## 🎯 What is Nanify?

Nanify Imaging provides a powerful yet simple way to integrate AI-generated images into your web applications. Instead of managing complex API calls and image storage, you can use declarative HTML tags that are automatically transformed into images, or use our REST API directly.

### Key Features

- **🎨 Declarative Image Generation** - Use HTML data attributes to generate images
- **🤖 AI-Powered** - Leverages Google's Gemini AI for high-quality image generation
- **💾 Smart Caching** - Automatic caching to reduce costs and improve performance
- **🎫 Credit System** - Flexible pay-as-you-go pricing model
- **💳 Stripe Integration** - Built-in payment processing
- **📊 Analytics Dashboard** - Track usage, manage sites, and monitor credits
- **🔒 Secure & Scalable** - Built with production-ready security and scalability
- **🚀 Easy Integration** - Simple JavaScript library for frontend integration

## 🏗️ System Architecture

```
┌─────────────────┐
│  Web Client     │
│  (Browser)      │
└────────┬────────┘
         │
         │ Include nanify.js OR call API directly
         │
         ▼
┌─────────────────────────────────────────────┐
│  JavaScript Library (Optional)               │
│  - Transforms data attributes to API calls  │
│  - Handles authentication                   │
└────────┬────────────────────────────────────┘
         │
         │ POST /image
         │ { api_key, namespace, prompt, width, height }
         │
         ▼
┌─────────────────────────────────────────────┐
│  API Service (Express/Node.js)              │
│  ┌─────────────────────────────────────┐   │
│  │ Middleware                           │   │
│  │ - CORS, Rate Limiting, Auth         │   │
│  └──────────┬──────────────────────────┘   │
│             │                               │
│  ┌──────────▼──────────────────────────┐   │
│  │ Business Logic                       │   │
│  │ - Process request                   │   │
│  │ - Call Gemini API                   │   │
│  │ - Cache results                     │   │
│  │ - Deduct credits                    │   │
│  └──────────┬──────────────────────────┘   │
└─────────────┼───────────────────────────────┘
              │
              ├──► Gemini AI (Google) - Generate Image
              │
              └──► PostgreSQL - Store metadata & credits
              
┌─────────────────────────────────────────────┐
│  Dashboard (Next.js)                        │
│  - User authentication                      │
│  - Site management                          │
│  - Credit purchasing (Stripe)               │
│  - Usage analytics                          │
└─────────────────────────────────────────────┘
```

## 📁 Project Structure

```
nanify-imaging/
├── api/                  # Express API service
│   ├── src/
│   │   ├── index.ts     # Main server
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # CORS, rate limiting, auth
│   │   ├── services/    # Image generation, caching
│   │   ├── db/          # Database queries
│   │   └── utils/       # Helpers
│   └── package.json
├── dashboard/           # Next.js admin dashboard
│   ├── src/
│   │   ├── app/        # Next.js 14 app router
│   │   ├── components/ # React components
│   │   └── lib/        # Database, auth, actions
│   └── package.json
├── js-library/          # Frontend JavaScript library
│   ├── src/
│   │   └── nanify.ts   # Main library code
│   └── package.json
├── database/            # Database migrations
│   ├── migrations/
│   └── migrate.ts
├── tests/              # Integration & browser tests
│   ├── api/           # API integration tests
│   └── browser/       # Browser automation tests
└── package.json       # Root workspace
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Yarn package manager
- Gemini API key ([Get one here](https://ai.google.dev/))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/nanify-imaging.git
cd nanify-imaging

# Install dependencies
yarn install

# Set up environment variables
cp api/.env.example api/.env
cp dashboard/.env.example dashboard/.env

# Configure your .env files with database and API credentials

# Run database migrations
yarn migrate

# Start development servers
yarn dev
```

The API will be available at `http://localhost:3001` and the dashboard at `http://localhost:3000`.

**For detailed setup instructions, see [GETTING_STARTED.md](GETTING_STARTED.md)**

## 💻 Usage Example

### HTML with Data Attributes

```html
<!DOCTYPE html>
<html>
<head>
    <title>Nanify Example</title>
</head>
<body>
    <!-- Declarative image generation -->
    <img 
        data-nanify
        data-api-key="your_api_key"
        data-namespace="blog"
        data-prompt="A serene mountain landscape at sunset"
        data-width="512"
        data-height="512"
        alt="Mountain landscape"
    />
    
    <!-- Include Nanify library -->
    <script src="http://localhost:3001/nanify.js"></script>
    <script>
        Nanify.init();
    </script>
</body>
</html>
```

### Direct API Call

```bash
curl -X POST http://localhost:3001/image \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "your_api_key",
    "namespace": "blog",
    "prompt": "A peaceful garden with flowers",
    "width": 512,
    "height": 512
  }'
```

### JavaScript Library

```javascript
Nanify.init({
    apiKey: 'your_api_key',
    apiUrl: 'http://localhost:3001'
});

Nanify.generate({
    prompt: 'A futuristic city skyline',
    namespace: 'blog',
    width: 512,
    height: 512
}).then(result => {
    console.log('Image URL:', result.url);
});
```

**For more examples, see [EXAMPLES.md](EXAMPLES.md)**

## 📚 Documentation

- **[Getting Started Guide](GETTING_STARTED.md)** - Complete setup instructions
- **[API Documentation](api/API.md)** - Endpoint reference and examples
- **[Deployment Guide](DEPLOYMENT.md)** - Production deployment instructions
- **[Usage Examples](EXAMPLES.md)** - Real-world code examples
- **[Project Summary](PROJECT_SUMMARY.md)** - What was built and why
- **[Testing Guide](tests/README.md)** - How to run tests
- **[Architecture Details](PROJECT.md)** - In-depth technical documentation

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL with pg driver
- **Authentication:** bcrypt for password hashing
- **AI Integration:** Google Gemini AI API
- **Payments:** Stripe

### Frontend (Dashboard)
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **UI:** React Server & Client Components
- **Styling:** Tailwind CSS
- **Authentication:** NextAuth.js
- **State Management:** React hooks & Server Actions

### JavaScript Library
- **Language:** TypeScript/JavaScript (ES6+)
- **Build Tool:** Rollup
- **Distribution:** npm registry

### Infrastructure
- **Database:** Managed PostgreSQL (Supabase/Neon/Railway)
- **API Hosting:** Railway/Render/Vercel
- **Dashboard Hosting:** Vercel
- **Monitoring:** Sentry (optional)

## 🧪 Testing

```bash
# Run all tests
yarn test

# Run API integration tests
yarn workspace api test

# Run browser tests
yarn workspace tests test:browser

# Set up test database
yarn setup-test
```

## 📦 Available Scripts

```bash
# Development
yarn dev              # Start all services
yarn dev:api          # Start API only
yarn dev:dashboard    # Start dashboard only

# Building
yarn build            # Build all packages
yarn build:api        # Build API
yarn build:dashboard  # Build dashboard
yarn build:library    # Build JS library

# Database
yarn migrate          # Run database migrations
yarn setup-test       # Setup test database

# Testing
yarn test             # Run all tests
```

## 🔐 Security Features

- **API Key Authentication** - Secure key-based access
- **Rate Limiting** - Protection against abuse
- **CORS Configuration** - Controlled cross-origin access
- **SQL Injection Prevention** - Parameterized queries
- **Password Hashing** - bcrypt with configurable rounds
- **HTTPS Enforcement** - SSL/TLS in production
- **Input Validation** - All inputs sanitized and validated

## 💰 Credit System

Nanify uses a credit-based pricing model:

- Images cost credits based on size and complexity
- Credits can be purchased via Stripe
- Multiple subscription tiers available
- Pay-as-you-go for flexibility

**Pricing Configuration:** See [`config/pricing-config.json`](config/pricing-config.json:1)

## 📊 Dashboard Features

- **User Authentication** - Secure login and registration
- **Site Management** - Create and manage multiple sites
- **API Key Management** - Generate and revoke API keys
- **Image Gallery** - View all generated images
- **Credit Management** - Purchase credits via Stripe
- **Usage Analytics** - Track image generation and credit usage
- **Subscription Management** - Upgrade/downgrade plans

## 🚀 Deployment

### Quick Deploy

**API (Railway):**
```bash
railway init
railway up
```

**Dashboard (Vercel):**
```bash
vercel --prod
```

**For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md)**

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Write or update tests
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Use meaningful commit messages
- Follow the existing code style

See [PROJECT.md](PROJECT.md) for detailed coding guidelines.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** - For powerful image generation capabilities
- **Vercel** - For excellent Next.js hosting
- **Railway** - For simple backend deployment
- **Stripe** - For payment processing
- **PostgreSQL** - For reliable data storage

## 📧 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/nanify-imaging/issues)
- **Email:** support@nanify.io
- **Documentation:** [Full documentation](./PROJECT.md)

## 🗺️ Roadmap

- [ ] Image editing capabilities (resize, crop, filter)
- [ ] Multiple AI model support (DALL-E, Stable Diffusion)
- [ ] Batch image generation
- [ ] Webhook notifications
- [ ] CDN integration for faster delivery
- [ ] Advanced analytics and reporting
- [ ] White-label options
- [ ] API versioning

## 📈 Project Status

**Current Version:** 1.0.0 (MVP Complete)

**What's Working:**
- ✅ Image generation via Gemini AI
- ✅ Credit-based pricing system
- ✅ Stripe payment integration
- ✅ User authentication and authorization
- ✅ Site and API key management
- ✅ Smart caching to reduce costs
- ✅ Rate limiting and security
- ✅ Comprehensive testing
- ✅ Production-ready deployment

**Known Limitations:**
- Single AI model (Gemini only)
- No bulk generation yet
- Basic image transformations only

See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for a complete project overview.

---

**Built with ❤️ by the Nanify Team**

**Last Updated:** October 2025  
**License:** MIT  
**Version:** 1.0.0