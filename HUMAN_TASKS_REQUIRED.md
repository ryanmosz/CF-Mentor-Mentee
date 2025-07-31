# Human Tasks Required

This document outlines the external services and configurations that require human setup for the Capital Factory platform to function in production.

## 🔐 Authentication & Database

### Supabase Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Copy project URL and anon key to `.env.local`

2. **Database Schema**
   - Run SQL migrations in `supabase/migrations/`
   - Set up Row Level Security (RLS) policies
   - Create database functions and triggers

3. **Environment Variables**
   ```bash
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

## 🤖 AI Integration

### OpenAI API

1. **API Key Setup**
   - Create account at [openai.com](https://platform.openai.com)
   - Generate API key
   - Add to environment variables
2. **Environment Variables**
   ```bash
   OPENAI_API_KEY=your_openai_api_key
   ```

## 📊 Data Sources

### Airtable Integration

1. **API Setup**
   - Create Airtable base for user validation
   - Generate personal access token
   - Configure base structure for Capital Factory users

2. **Environment Variables**
   ```bash
   AIRTABLE_API_KEY=your_airtable_api_key
   AIRTABLE_BASE_ID=your_airtable_base_id
   ```

### LinkedIn API (Optional)

1. **LinkedIn Developer Account**
   - Apply for LinkedIn developer access
   - Create application for profile enrichment
   - Get client credentials

2. **Environment Variables**
   ```bash
   LINKEDIN_CLIENT_ID=your_linkedin_client_id
   LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
   ```

## 📧 Email Services

### SendGrid Setup

1. **Account Creation**
   - Sign up at [sendgrid.com](https://sendgrid.com)
   - Verify sender identity
   - Create API key

2. **Environment Variables**
   ```bash
   SENDGRID_API_KEY=your_sendgrid_api_key
   FROM_EMAIL=noreply@capitalfactory.com
   ```

## 📅 Calendar Integration

### Google Calendar API

1. **Google Cloud Console**
   - Enable Calendar API
   - Create OAuth 2.0 credentials
   - Configure consent screen

2. **Environment Variables**
   ```bash
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

### Microsoft Outlook API

1. **Azure App Registration**
   - Register app in Azure portal
   - Configure Calendar permissions
   - Get client credentials

2. **Environment Variables**
   ```bash
   OUTLOOK_CLIENT_ID=your_outlook_client_id
   OUTLOOK_CLIENT_SECRET=your_outlook_client_secret
   ```

## ☁️ File Storage

### AWS S3 Setup

1. **AWS Account**
   - Create S3 bucket for file uploads
   - Configure IAM user with S3 permissions
   - Generate access keys

2. **Environment Variables**
   ```bash
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_aws_access_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret_key
   AWS_S3_BUCKET=capital-factory-uploads
   ```

## 🚀 Deployment

### Domain & SSL

1. **Domain Setup**
   - Purchase domain (e.g., mentor.capitalfactory.com)
   - Configure DNS records
   - Set up SSL certificate

2. **Environment Variables**
   ```bash
   NEXTAUTH_URL=https://your-production-domain.com
   ```

### Vercel Deployment

1. **Vercel Account**
   - Connect GitHub repository
   - Configure environment variables
   - Set up automatic deployments

2. **Custom Domain**
   - Add custom domain in Vercel
   - Configure DNS records
   - Enable automatic SSL

## 🔒 Security Configuration

### JWT Secret

Generate a secure secret for JWT signing:

```bash
# Generate secure random string
openssl rand -base64 32

# Add to environment
NEXTAUTH_SECRET=your_secure_jwt_secret
```

### API Rate Limiting

1. **Implement rate limiting**
   - Configure Redis for rate limiting (optional)
   - Set up API quotas
   - Monitor usage patterns

## 📈 Analytics & Monitoring

### Error Tracking (Optional)

1. **Sentry Setup**
   - Create Sentry project
   - Configure error tracking
   - Set up performance monitoring

### User Analytics (Optional)

1. **PostHog Setup**
   - Create PostHog project
   - Configure event tracking
   - Set up user behavior analysis

## 🧪 Testing Infrastructure

### Cypress Cloud (Optional)

1. **Test Recording**
   - Set up Cypress Dashboard
   - Configure test recording
   - Enable parallel testing

## 🔄 CI/CD Pipeline

### GitHub Actions

1. **Secrets Configuration**
   - Add all environment variables as GitHub secrets
   - Configure deployment keys
   - Set up automated testing

2. **Workflow Setup**
   - Tests run on every PR
   - Automatic deployment to staging
   - Manual deployment to production

## ✅ Checklist

### Essential for Development

- [ ] Copy `.env.local.example` to `.env.local`
- [ ] Set `USE_MOCK_DATA=true` for local development
- [ ] Set `NEXTAUTH_SECRET` to any secure string

### Essential for Production

- [ ] Supabase project and database setup
- [ ] OpenAI API key for AI matching
- [ ] Airtable integration for user validation
- [ ] Domain and SSL configuration
- [ ] Email service (SendGrid) setup

### Optional but Recommended

- [ ] LinkedIn API for profile enrichment
- [ ] Calendar integrations (Google/Outlook)
- [ ] AWS S3 for file uploads
- [ ] Error tracking (Sentry)
- [ ] User analytics (PostHog)

## 🆘 Troubleshooting

### Common Issues

1. **Mock data not loading**
   - Ensure `USE_MOCK_DATA=true` in `.env.local`
   - Check if mock files exist in `lib/mocks/`

2. **Build failures**
   - Run `npm run type-check` to identify TypeScript issues
   - Check for missing environment variables

3. **Authentication issues**
   - Verify `NEXTAUTH_SECRET` is set
   - Check Supabase configuration

### Getting Help

- Check the README.md for setup instructions
- Review error messages in the browser console
- Contact the development team for assistance

---

**Note**: The platform will run in development mode with mock data even without external services configured. This allows for immediate development and testing.
