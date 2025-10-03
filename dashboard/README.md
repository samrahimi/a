# Nanify Dashboard

Admin dashboard for managing the Nanify image generation service. Built with Next.js 14, NextAuth.js, and Tailwind CSS.

## Features

- **Authentication**: Secure email/password authentication with NextAuth.js
- **Site Management**: Create and manage multiple sites with custom configurations
- **Image Browser**: View and manage generated images with pagination
- **Credit System**: Purchase credits via Stripe integration
- **Dashboard**: Overview of sites, images, and credit balance

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Authentication**: NextAuth.js
- **Database**: PostgreSQL (shared with API)
- **Styling**: Tailwind CSS
- **Payments**: Stripe
- **Deployment**: Vercel (recommended)

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database (same as API)
- Stripe account (for payments)

## Setup

### 1. Install Dependencies

```bash
cd dashboard
npm install
```

### 2. Environment Variables

Copy the example environment file and configure:

```bash
cp .env.example .env
```

Required environment variables:

```env
# Database (same as API)
DATABASE_URL=postgresql://user:password@localhost:5432/nanify_db

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Stripe Keys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# API URL (for image URLs)
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Database Setup

The dashboard uses the same database as the API. Make sure you've run the migrations:

```bash
cd ../database
npm run migrate
```

### 4. Stripe Setup

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe Dashboard
3. Set up a webhook endpoint:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### 5. Run Development Server

```bash
npm run dev
```

The dashboard will be available at http://localhost:3000

## Project Structure

```
dashboard/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home (redirects to dashboard)
│   │   ├── login/             # Login page
│   │   ├── signup/            # Signup page
│   │   ├── dashboard/         # Dashboard home
│   │   ├── sites/             # Site management pages
│   │   ├── credits/           # Credits and billing
│   │   └── api/               # API routes
│   │       ├── auth/          # NextAuth routes
│   │       └── stripe/        # Stripe webhook
│   ├── components/            # Reusable React components
│   │   ├── navigation.tsx     # Top navigation bar
│   │   ├── session-provider.tsx
│   │   ├── delete-site-button.tsx
│   │   └── delete-image-button.tsx
│   ├── lib/                   # Core utilities
│   │   ├── auth.ts           # NextAuth configuration
│   │   ├── db.ts             # Database connection
│   │   └── actions.ts        # Server Actions
│   └── types/                 # TypeScript type definitions
│       └── index.ts
├── public/                    # Static assets
├── .env.example              # Environment variables template
├── next.config.js            # Next.js configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies
```

## Key Features

### Authentication

- Email/password authentication
- JWT-based sessions
- Protected routes via middleware
- Auto-redirect for unauthenticated users

### Site Management

- Create sites with unique IDs
- Configure origin whitelists (CORS)
- Set custom style prompts
- Edit and delete sites

### Image Browser

- View all images for a site
- Paginated display (20 per page)
- Delete individual images
- View image metadata (dimensions, views, date)

### Credit System

- Purchase credits via Stripe Checkout
- Real-time balance updates
- Transaction history
- Configurable pricing (from config file)

### Dashboard Stats

- Total sites count
- Total images generated
- Current credit balance
- Recent transactions

## Server Actions

The dashboard uses Next.js Server Actions for data mutations:

- `signupUser()` - Create new user account
- `createSite()` - Create new site
- `updateSiteOrigins()` - Update site origins
- `updateSiteStyle()` - Update site style
- `deleteSite()` - Delete site
- `getSiteImages()` - Get paginated images
- `deleteImage()` - Delete image
- `createCheckoutSession()` - Create Stripe session
- `getDashboardStats()` - Get dashboard statistics

## API Routes

- `POST /api/auth/[...nextauth]` - NextAuth authentication
- `POST /api/stripe/webhook` - Stripe payment webhook

## Security

- All routes protected by NextAuth middleware
- CSRF protection via NextAuth
- SQL injection prevention (parameterized queries)
- Stripe webhook signature verification
- Password hashing with bcryptjs

## Development

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
npm start
```

### Lint Code

```bash
npm run lint
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import repository in Vercel
3. Configure environment variables
4. Deploy

### Environment Variables for Production

Make sure to set all required environment variables in your deployment platform:

- `DATABASE_URL` - Production database URL
- `NEXTAUTH_URL` - Production URL (e.g., https://dashboard.nanify.io)
- `NEXTAUTH_SECRET` - Strong random secret
- `STRIPE_SECRET_KEY` - Production Stripe key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Production publishable key
- `STRIPE_WEBHOOK_SECRET` - Production webhook secret
- `NEXT_PUBLIC_API_URL` - Production API URL

## Troubleshooting

### Database Connection Issues

- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check network connectivity

### Authentication Issues

- Verify `NEXTAUTH_SECRET` is set
- Check `NEXTAUTH_URL` matches your domain
- Clear browser cookies and try again

### Stripe Payment Issues

- Verify Stripe keys are correct
- Check webhook endpoint is accessible
- Review Stripe dashboard for webhook logs
- Ensure webhook secret matches

### Image Display Issues

- Verify `NEXT_PUBLIC_API_URL` is correct
- Check API server is running
- Verify image files exist in API's public directory

## Support

For issues or questions, please refer to the main project documentation or create an issue on GitHub.

## License

See main project LICENSE file.