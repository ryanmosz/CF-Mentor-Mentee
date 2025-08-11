# Database Setup Guide

## Quick Setup

Run the automated setup script:

```bash
./scripts/setup-database.sh
```

This script will:
1. Start Supabase local development
2. Apply all migrations in order
3. Load realistic seed data
4. Verify the setup
5. Display connection information

## Manual Setup

If you prefer manual setup or need to troubleshoot:

### 1. Start Supabase

```bash
supabase start
```

### 2. Apply Migrations

```bash
# Reset and apply all migrations
supabase db reset

# Or apply individual migrations
supabase db push
```

### 3. Load Seed Data

```bash
# Load seed data (development only)
supabase db run --file supabase/seed.sql
```

## Verification

### Check Tables
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

### Check Data
```sql
-- Quick stats
SELECT 
    'Users' as table_name, COUNT(*) as count FROM users
UNION ALL SELECT 'Profiles', COUNT(*) FROM profiles
UNION ALL SELECT 'Tags', COUNT(*) FROM tags
UNION ALL SELECT 'Matches', COUNT(*) FROM matches
UNION ALL SELECT 'Bookings', COUNT(*) FROM bookings;
```

### Test RLS Policies
```sql
-- Test as a specific user
SET request.jwt.claims TO '{"sub": "550e8400-e29b-41d4-a716-446655440101"}';
SELECT * FROM profiles WHERE user_id = '550e8400-e29b-41d4-a716-446655440101';
```

## Troubleshooting

### Common Issues

1. **Migration Fails**: Check for syntax errors in SQL files
2. **RLS Denies Access**: Verify user context and policies
3. **Seed Data Conflicts**: Reset database and rerun migrations
4. **Connection Issues**: Ensure Supabase is running locally

### Reset Database
```bash
supabase db reset --linked=false
```

### View Logs
```bash
supabase logs
```

## API Testing

Once database is set up, test with API endpoints:

```bash
# Health check
curl http://localhost:3000/api/health

# Auth validation
curl -X POST http://localhost:3000/api/auth/validate \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah.chen@techstartup.com"}'

# Get profiles (requires auth)
curl http://localhost:3000/api/profiles \
  -H "Authorization: Bearer mentor-token-sarah"
```

## Production Deployment

For production:

1. Update environment variables in `.env.local`
2. Use Supabase cloud instance
3. Run migrations through Supabase dashboard
4. Load production-appropriate seed data
5. Set up monitoring and backups

## Maintenance

### Regular Tasks
- Monitor query performance
- Archive old audit logs
- Update analytics tables
- Backup critical data
- Review and optimize indexes

### Performance Monitoring
- Watch for slow queries on `matches` and `bookings` tables
- Monitor RLS policy performance
- Check array query performance on `profiles`
- Review audit log growth
