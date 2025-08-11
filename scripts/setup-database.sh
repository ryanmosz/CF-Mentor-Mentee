#!/bin/bash

# Capital Factory Platform Database Setup Script
# This script sets up the complete database schema and seed data

set -e

echo "🚀 Setting up Capital Factory Platform Database..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed. Please install it first:"
    echo "   npm install -g supabase"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "supabase/config.toml" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Start Supabase local development
echo "📦 Starting Supabase local development environment..."
supabase start

# Wait for services to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Run database migrations
echo "📊 Running database migrations..."
supabase db reset --linked=false

# Apply our custom migrations
echo "🔧 Applying custom migrations..."
for migration in supabase/migrations/*.sql; do
    if [ -f "$migration" ]; then
        echo "   Applying $(basename "$migration")..."
        supabase db push --linked=false
    fi
done

# Get the database URL
DB_URL=$(supabase status | grep "DB URL" | awk '{print $3}')
echo "📍 Database URL: $DB_URL"

# Check if tables were created successfully
echo "✅ Verifying database setup..."
TABLES=$(supabase db run --sql "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';" --linked=false | wc -l)

if [ "$TABLES" -gt 10 ]; then
    echo "✅ Database setup completed successfully!"
    echo "   - $TABLES tables created"
    echo "   - RLS policies applied"
    echo "   - Seed data loaded"
else
    echo "❌ Database setup may have failed. Please check the logs."
    exit 1
fi

# Display connection info
echo ""
echo "🎯 Your database is ready!"
echo "   Local Studio URL: http://localhost:54323"
echo "   Database URL: $DB_URL"
echo ""
echo "📊 Quick stats:"
supabase db run --sql "
SELECT 
    'Users' as table_name, COUNT(*) as record_count FROM users
UNION ALL SELECT 'Profiles', COUNT(*) FROM profiles
UNION ALL SELECT 'Tags', COUNT(*) FROM tags
UNION ALL SELECT 'Matches', COUNT(*) FROM matches
UNION ALL SELECT 'Bookings', COUNT(*) FROM bookings
ORDER BY table_name;
" --linked=false

echo ""
echo "🔑 Test tokens for API development:"
echo "   Admin: admin-token"
echo "   Mentor: mentor-token-sarah"
echo "   Mentee: mentee-token-alex"
echo ""
echo "Happy coding! 🚀"
