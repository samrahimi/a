# Deployment Guide

This guide covers deploying Nanify Imaging to production environments.

## Table of Contents

- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [API Service Deployment](#api-service-deployment)
- [Dashboard Deployment](#dashboard-deployment)
- [Security Considerations](#security-considerations)
- [Monitoring and Logging](#monitoring-and-logging)
- [Scaling Considerations](#scaling-considerations)
- [Backup Strategy](#backup-strategy)
- [SSL/HTTPS Setup](#sslhttps-setup)
- [Domain Configuration](#domain-configuration)
- [Deployment Checklist](#deployment-checklist)

## Environment Variables

### Production API Environment Variables

Create [`api/.env.production`](api/.env.production:1) (see `.env.production.example`):

```bash
# Database - Use managed PostgreSQL service
DATABASE_URL=postgresql://username:password@host:5432/nanify_production?sslmode=require

# Gemini AI API
GEMINI_API_KEY=your_production_gemini_key

# Server Configuration
PORT=3001
NODE_ENV=production
API_BASE_URL=https://api.yourdomain.com

# CORS - Production domains only
ALLOWED_ORIGINS=https://yourdomain.com,https://dashboard.yourdomain.com

# Security
SESSION_SECRET=your_strong_session_secret_min_32_chars
BCRYPT_ROUNDS=12

# Rate Limiting (stricter in production)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=50

# Image Cache
CACHE_ENABLED=true
CACHE_MAX_AGE=86400

# Optional: Monitoring
SENTRY_DSN=your_sentry_dsn_for_error_tracking
LOG_LEVEL=info
```

### Production Dashboard Environment Variables

Create [`dashboard/.env.production`](dashboard/.env.production:1):

```bash
# Database
DATABASE_URL=postgresql://username:password@host:5432/nanify_production?sslmode=require

# NextAuth
NEXTAUTH_URL=https://dashboard.yourdomain.com
NEXTAUTH_SECRET=your_strong_nextauth_secret_min_32_chars

# Stripe (Production Keys)
STRIPE_SECRET_KEY=sk_live_your_production_stripe_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_production_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_production_webhook_secret

# API URL
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# Optional: Analytics
NEXT_PUBLIC_GA_ID=your_google_analytics_id
```

## Database Setup

### Choosing a Database Provider

Recommended managed PostgreSQL providers:

1. **Supabase** (Recommended for quick setup)
   - Built-in auth and real-time features
   - Free tier available
   - SSL enabled by default
   - Easy connection pooling

2. **Neon**
   - Serverless PostgreSQL
   - Auto-scaling
   - Generous free tier
   - Excellent for modern apps

3. **Railway**
   - Simple deployment
   - Good for monorepo projects
   - Auto-scaling
   - Integrated with app deployment

4. **AWS RDS**
   - Enterprise-grade
   - Full control
   - More expensive
   - Requires more configuration

### Database Migration Process

#### 1. Create Production Database

```bash
# For managed services, create database through their UI
# Or use their CLI

# Supabase example:
supabase db create nanify-production

# Neon example:
neonctl databases create nanify-production
```

#### 2. Set DATABASE_URL

```bash
# Get connection string from your provider
# Format: postgresql://username:password@host:port/database?sslmode=require

# Example:
DATABASE_URL=postgresql://user:pass@db.region.provider.com:5432/nanify_production?sslmode=require
```

#### 3. Run Migrations

```bash
# From project root
export DATABASE_URL="your_production_database_url"

# Run migration script
yarn ts-node database/migrate.ts

# Or manually:
psql "$DATABASE_URL" -f database/migrations/001_initial_schema.sql
```

#### 4. Verify Database Setup

```bash
# Connect to database
psql "$DATABASE_URL"

# List tables
\dt

# Expected tables:
# - users
# - sites
# - api_keys
# - images
# - credits_ledger
# - subscription_plans
# - subscriptions
```

#### 5. Seed Initial Data (Optional)

```sql
-- Insert subscription plans
INSERT INTO subscription_plans (name, price_cents, credits_per_month, description)
VALUES 
  ('Free', 0, 100, 'Free tier with basic features'),
  ('Pro', 1999, 1000, 'Professional tier with advanced features'),
  ('Enterprise', 9999, 10000, 'Enterprise tier with premium support');
```

## API Service Deployment

### Recommended Platform: Railway or Render

#### Railway Deployment

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and Initialize:**
   ```bash
   railway login
   railway init
   ```

3. **Configure Build:**
   
   Create [`railway.json`](railway.json:1):
   ```json
   {
     "$schema": "https://railway.app/railway.schema.json",
     "build": {
       "builder": "NIXPACKS",
       "buildCommand": "cd api && yarn install && yarn build"
     },
     "deploy": {
       "startCommand": "cd api && yarn start",
       "restartPolicyType": "ON_FAILURE",
       "restartPolicyMaxRetries": 10
     }
   }
   ```

4. **Set Environment Variables:**
   ```bash
   # Set each variable
   railway variables set DATABASE_URL="your_db_url"
   railway variables set GEMINI_API_KEY="your_key"
   railway variables set NODE_ENV="production"
   # ... set all other variables
   ```

5. **Deploy:**
   ```bash
   railway up
   ```

#### Render Deployment

1. **Create `render.yaml`:**
   ```yaml
   services:
     - type: web
       name: nanify-api
       env: node
       region: oregon
       buildCommand: cd api && yarn install && yarn build
       startCommand: cd api && yarn start
       envVars:
         - key: NODE_ENV
           value: production
         - key: DATABASE_URL
           sync: false
         - key: GEMINI_API_KEY
           sync: false
         - key: PORT
           value: 3001
   ```

2. **Connect GitHub and Deploy:**
   - Go to Render dashboard
   - Connect your GitHub repository
   - Render will auto-deploy on push

### Vercel Deployment (Alternative for API)

While Vercel is better for Next.js, you can deploy the API as serverless functions:

1. **Create `vercel.json`:**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "api/src/index.ts",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "api/src/index.ts"
       }
     ]
   }
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

## Dashboard Deployment

### Recommended Platform: Vercel

#### Vercel Deployment Steps

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Configure Project:**
   
   Create [`vercel.json`](vercel.json:1):
   ```json
   {
     "buildCommand": "cd dashboard && yarn build",
     "devCommand": "cd dashboard && yarn dev",
     "installCommand": "yarn install",
     "framework": "nextjs",
     "outputDirectory": "dashboard/.next"
   }
   ```

3. **Set Environment Variables:**
   
   In Vercel dashboard (or CLI):
   ```bash
   vercel env add DATABASE_URL production
   vercel env add NEXTAUTH_SECRET production
   vercel env add NEXTAUTH_URL production
   vercel env add STRIPE_SECRET_KEY production
   vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
   vercel env add STRIPE_WEBHOOK_SECRET production
   vercel env add NEXT_PUBLIC_API_URL production
   ```

4. **Deploy:**
   ```bash
   cd dashboard
   vercel --prod
   ```

#### Alternative: Netlify

1. **Create `netlify.toml`:**
   ```toml
   [build]
     base = "dashboard"
     command = "yarn build"
     publish = ".next"
   
   [[plugins]]
     package = "@netlify/plugin-nextjs"
   ```

2. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

## Security Considerations

### API Security

1. **Enable HTTPS Only:**
   ```typescript
   // In production, redirect HTTP to HTTPS
   if (process.env.NODE_ENV === 'production') {
     app.use((req, res, next) => {
       if (req.headers['x-forwarded-proto'] !== 'https') {
         return res.redirect(301, `https://${req.hostname}${req.url}`);
       }
       next();
     });
   }
   ```

2. **Strict CORS Configuration:**
   ```bash
   # Only allow specific production domains
   ALLOWED_ORIGINS=https://yourdomain.com,https://dashboard.yourdomain.com
   ```

3. **Rate Limiting:**
   ```bash
   # Stricter limits for production
   RATE_LIMIT_MAX_REQUESTS=50
   RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
   ```

4. **Secure Headers:**
   ```typescript
   import helmet from 'helmet';
   app.use(helmet());
   ```

5. **API Key Security:**
   - Store API keys hashed in database
   - Use environment variables for sensitive data
   - Never log API keys
   - Implement key rotation strategy

### Database Security

1. **Use SSL Connections:**
   ```bash
   DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
   ```

2. **Strong Passwords:**
   - Use generated passwords (32+ characters)
   - Store in secure secret manager
   - Rotate regularly

3. **Least Privilege:**
   - Create separate database users for different services
   - Grant only necessary permissions

4. **Connection Pooling:**
   - Limit max connections
   - Set reasonable timeout values

### Application Security

1. **Environment Variables:**
   - Never commit `.env` files
   - Use secret managers (Railway Secrets, Vercel Env Vars)
   - Different secrets for each environment

2. **Password Security:**
   ```bash
   # Use higher bcrypt rounds in production
   BCRYPT_ROUNDS=12
   ```

3. **Session Security:**
   ```bash
   # Strong session secrets
   SESSION_SECRET=your_very_long_random_secret_min_32_chars
   NEXTAUTH_SECRET=another_very_long_random_secret_min_32_chars
   ```

4. **Input Validation:**
   - Validate all user inputs
   - Sanitize data before database queries
   - Use parameterized queries only

## Monitoring and Logging

### Application Monitoring

#### Sentry Integration

1. **Install Sentry:**
   ```bash
   cd api
   yarn add @sentry/node
   ```

2. **Configure Sentry:**
   ```typescript
   import * as Sentry from '@sentry/node';
   
   if (process.env.SENTRY_DSN) {
     Sentry.init({
       dsn: process.env.SENTRY_DSN,
       environment: process.env.NODE_ENV,
       tracesSampleRate: 0.1,
     });
   }
   ```

3. **Add to Environment:**
   ```bash
   SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
   ```

### Structured Logging

```typescript
// utils/logger.ts
export const logger = {
  info: (message: string, meta?: any) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      meta,
      timestamp: new Date().toISOString(),
      service: 'nanify-api',
    }));
  },
  error: (message: string, error?: Error, meta?: any) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.message,
      stack: error?.stack,
      meta,
      timestamp: new Date().toISOString(),
      service: 'nanify-api',
    }));
  },
};
```

### Health Checks

Implement health check endpoints:

```typescript
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await pool.query('SELECT 1');
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected',
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed',
    });
  }
});
```

### Uptime Monitoring

Use services like:
- **UptimeRobot** (Free tier available)
- **Pingdom**
- **StatusCake**

Monitor:
- `/health` endpoint every 5 minutes
- Response time < 500ms
- Alert on downtime

## Scaling Considerations

### Database Scaling

1. **Connection Pooling:**
   ```typescript
   const pool = new Pool({
     max: 20,  // Maximum connections
     idleTimeoutMillis: 30000,
     connectionTimeoutMillis: 2000,
   });
   ```

2. **Read Replicas:**
   - Use read replicas for analytics queries
   - Write to primary, read from replicas
   - Configure in managed PostgreSQL service

3. **Indexing:**
   ```sql
   -- Ensure these indexes exist
   CREATE INDEX idx_api_keys_key ON api_keys(key);
   CREATE INDEX idx_images_site_id ON images(site_id);
   CREATE INDEX idx_images_created_at ON images(created_at DESC);
   CREATE INDEX idx_users_email ON users(email);
   ```

### API Scaling

1. **Horizontal Scaling:**
   - Deploy multiple API instances
   - Use load balancer
   - Railway/Render handle this automatically

2. **Caching:**
   ```typescript
   // Cache frequently accessed data
   import NodeCache from 'node-cache';
   const cache = new NodeCache({ stdTTL: 600 });
   ```

3. **Rate Limiting:**
   - Prevent abuse
   - Protect against DDoS
   - Already implemented in middleware

### Image Storage

1. **CDN:**
   - Images already served from cache
   - Consider CloudFlare R2 or Cloudinary
   - Enable image optimization

2. **Lazy Loading:**
   - Implement in frontend
   - Reduce initial page load

## Backup Strategy

### Database Backups

#### Automated Backups

Most managed database providers offer automated backups:

**Supabase:**
```bash
# Automatic daily backups (included)
# Point-in-time recovery available
```

**Neon:**
```bash
# Automatic backups every 24 hours
# Restore from Neon dashboard
```

**Manual Backup:**
```bash
# Create backup
pg_dump "$DATABASE_URL" > backup_$(date +%Y%m%d_%H%M%S).sql

# Compress
gzip backup_$(date +%Y%m%d_%H%M%S).sql

# Upload to S3 or cloud storage
aws s3 cp backup_*.sql.gz s3://your-backup-bucket/
```

#### Restore from Backup

```bash
# Uncompress
gunzip backup_20250101_120000.sql.gz

# Restore
psql "$DATABASE_URL" < backup_20250101_120000.sql
```

### Application Backups

1. **Code:** Git repository (GitHub/GitLab)
2. **Environment Variables:** Document or use secret manager
3. **Configuration:** Version controlled in repo

### Backup Schedule

- **Daily:** Automated database backups
- **Weekly:** Manual verification of backup integrity
- **Monthly:** Test restore process
- **Before deployments:** Create backup snapshot

## SSL/HTTPS Setup

### For API (Railway/Render)

**Automatic SSL:**
- Railway and Render provide free SSL certificates
- Certificates auto-renew
- Forced HTTPS by default

**Custom Domain SSL:**
1. Add custom domain in platform dashboard
2. Add DNS records as instructed
3. SSL certificate provisioned automatically

### For Dashboard (Vercel)

**Automatic SSL:**
- Vercel provides free SSL for all deployments
- Includes Vercel domain and custom domains
- Auto-renewal

**Custom Domain:**
1. Go to Vercel project settings
2. Add custom domain
3. Update DNS records:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

### Force HTTPS

Already implemented in API middleware:

```typescript
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(301, `https://${req.hostname}${req.url}`);
    }
    next();
  });
}
```

## Domain Configuration

### DNS Setup

#### API Domain (api.yourdomain.com)

**Railway/Render:**
```
Type: CNAME
Name: api
Value: your-app.railway.app (or render.com)
TTL: 300
```

#### Dashboard Domain (yourdomain.com or dashboard.yourdomain.com)

**Vercel:**
```
Type: A
Name: @ (or dashboard)
Value: 76.76.21.21
TTL: 300

Type: CNAME  
Name: www (if using www)
Value: cname.vercel-dns.com
TTL: 300
```

### Verify DNS Propagation

```bash
# Check DNS records
dig api.yourdomain.com
dig yourdomain.com

# Or use online tools
# https://dnschecker.org
```

## Deployment Checklist

### Pre-Deployment

- [ ] All tests passing locally
- [ ] Code reviewed and approved
- [ ] Environment variables documented
- [ ] Database migrations tested
- [ ] Backup created
- [ ] Security audit completed
- [ ] Performance tested
- [ ] Documentation updated

### Database

- [ ] Production database created
- [ ] DATABASE_URL configured
- [ ] Migrations executed successfully
- [ ] Initial data seeded (if needed)
- [ ] Backups configured
- [ ] Connection pooling set up
- [ ] SSL enabled

### API Service

- [ ] Deployed to Railway/Render/Vercel
- [ ] All environment variables set
- [ ] Health check endpoint working
- [ ] CORS configured for production domains
- [ ] Rate limiting active
- [ ] SSL/HTTPS enabled
- [ ] Custom domain configured (if applicable)
- [ ] Monitoring configured

### Dashboard

- [ ] Deployed to Vercel/Netlify
- [ ] All environment variables set
- [ ] Authentication working
- [ ] API connection verified
- [ ] Stripe integration working (if applicable)
- [ ] SSL/HTTPS enabled
- [ ] Custom domain configured
- [ ] Error tracking enabled

### Security

- [ ] All secrets stored securely
- [ ] No `.env` files in repository
- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation active
- [ ] SQL injection prevention verified
- [ ] API keys hashed in database

### Post-Deployment

- [ ] All services accessible
- [ ] Health checks passing
- [ ] Authentication flow works
- [ ] Image generation works
- [ ] Stripe payments work (if applicable)
- [ ] Monitoring active
- [ ] Logs being collected
- [ ] Alerts configured
- [ ] Team notified of deployment

### Testing

- [ ] Create test user account
- [ ] Create test site
- [ ] Generate test image
- [ ] Verify image caching
- [ ] Test API endpoints
- [ ] Test dashboard features
- [ ] Verify credit system
- [ ] Test subscription flow (if applicable)

## Rollback Procedure

If deployment fails or issues arise:

### 1. API Rollback

**Railway:**
```bash
railway rollback
```

**Render:**
- Go to dashboard
- Select previous deployment
- Click "Rollback"

**Vercel (if using for API):**
```bash
vercel rollback
```

### 2. Dashboard Rollback

**Vercel:**
```bash
vercel rollback
```

Or via dashboard:
- Go to deployments
- Select working deployment
- Click "Promote to Production"

### 3. Database Rollback

**If schema changed:**
```bash
# Restore from backup
psql "$DATABASE_URL" < backup_before_deployment.sql
```

**If data changed:**
```sql
-- Use transaction rollback if caught early
ROLLBACK;
```

### 4. Communication

- Notify team of rollback
- Document what went wrong
- Create issue for investigation
- Plan fix and re-deployment

## Production Monitoring

### Metrics to Track

1. **API Performance:**
   - Response times
   - Error rates
   - Request volume
   - Database query times

2. **User Activity:**
   - New sign-ups
   - Image generations
   - Credit usage
   - Active users

3. **System Health:**
   - CPU usage
   - Memory usage
   - Database connections
   - Disk space

4. **Business Metrics:**
   - Revenue (Stripe)
   - Credit purchases
   - Subscription renewals
   - Churn rate

### Setting Up Alerts

Configure alerts for:
- API downtime > 1 minute
- Error rate > 5%
- Response time > 2 seconds
- Database CPU > 80%
- Disk space < 20%

## Cost Optimization

### Database

- Use connection pooling
- Implement query caching
- Create proper indexes
- Archive old data
- Use read replicas for analytics

### API Hosting

- Use auto-scaling
- Set reasonable min/max instances
- Implement caching
- Optimize cold starts

### Image Storage

- Use CDN for image delivery
- Implement image optimization
- Set appropriate cache headers
- Consider lazy loading

### Monitoring

- Free tier services where possible
- Sample traces instead of all
- Aggregate logs efficiently

## Support and Maintenance

### Regular Maintenance Tasks

**Daily:**
- Check error logs
- Monitor uptime
- Review performance metrics

**Weekly:**
- Review slow queries
- Check backup integrity
- Update dependencies (if needed)

**Monthly:**
- Security audit
- Performance optimization
- Cost review
- Documentation updates

### Emergency Contacts

Document:
- On-call rotation
- Escalation procedures
- Service provider support contacts
- Database admin contacts

## Additional Resources

- **Railway Docs:** https://docs.railway.app
- **Render Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **PostgreSQL:** https://www.postgresql.org/docs/
- **Sentry:** https://docs.sentry.io

---

**Last Updated:** 2025-10-03  
**Version:** 1.0