-- Capital Factory Platform Database Seeding Script
-- Description: Realistic seed data for development and testing

-- Clear existing data (for development reseeding)
TRUNCATE TABLE audit_logs CASCADE;
TRUNCATE TABLE platform_analytics CASCADE;
TRUNCATE TABLE user_analytics CASCADE;
TRUNCATE TABLE notifications CASCADE;
TRUNCATE TABLE bookings CASCADE;
TRUNCATE TABLE availability CASCADE;
TRUNCATE TABLE matches CASCADE;
TRUNCATE TABLE reputation_history CASCADE;
TRUNCATE TABLE reputation_scores CASCADE;
TRUNCATE TABLE profile_tags CASCADE;
TRUNCATE TABLE tags CASCADE;
TRUNCATE TABLE profiles CASCADE;
TRUNCATE TABLE users CASCADE;

-- Insert sample tags for skills, interests, and industries
INSERT INTO tags (id, name, category, description, ai_confidence_score, usage_count) VALUES
-- Skills
('550e8400-e29b-41d4-a716-446655440001', 'JavaScript', 'skill', 'Programming language for web development', 0.95, 156),
('550e8400-e29b-41d4-a716-446655440002', 'Python', 'skill', 'Versatile programming language for data science and web development', 0.95, 143),
('550e8400-e29b-41d4-a716-446655440003', 'Leadership', 'skill', 'Ability to guide and inspire teams', 0.90, 189),
('550e8400-e29b-41d4-a716-446655440004', 'Product Management', 'skill', 'Strategic product planning and execution', 0.92, 134),
('550e8400-e29b-41d4-a716-446655440005', 'Data Science', 'skill', 'Statistical analysis and machine learning', 0.94, 98),
('550e8400-e29b-41d4-a716-446655440006', 'Marketing', 'skill', 'Brand promotion and customer acquisition strategies', 0.89, 167),
('550e8400-e29b-41d4-a716-446655440007', 'Sales', 'skill', 'Revenue generation and customer relationship management', 0.91, 145),
('550e8400-e29b-41d4-a716-446655440008', 'Fundraising', 'skill', 'Securing investment and capital for startups', 0.93, 87),
('550e8400-e29b-41d4-a716-446655440009', 'React', 'skill', 'JavaScript framework for building user interfaces', 0.96, 123),
('550e8400-e29b-41d4-a716-446655440010', 'Node.js', 'skill', 'JavaScript runtime for server-side development', 0.95, 109),

-- Industries
('550e8400-e29b-41d4-a716-446655440011', 'FinTech', 'industry', 'Financial technology and services', 0.97, 78),
('550e8400-e29b-41d4-a716-446655440012', 'HealthTech', 'industry', 'Healthcare technology and medical devices', 0.96, 65),
('550e8400-e29b-41d4-a716-446655440013', 'EdTech', 'industry', 'Educational technology and e-learning', 0.95, 72),
('550e8400-e29b-41d4-a716-446655440014', 'E-commerce', 'industry', 'Online retail and marketplace platforms', 0.94, 89),
('550e8400-e29b-41d4-a716-446655440015', 'SaaS', 'industry', 'Software as a Service platforms', 0.98, 134),
('550e8400-e29b-41d4-a716-446655440016', 'AI/ML', 'industry', 'Artificial Intelligence and Machine Learning', 0.97, 67),
('550e8400-e29b-41d4-a716-446655440017', 'Cybersecurity', 'industry', 'Information security and data protection', 0.96, 54),
('550e8400-e29b-41d4-a716-446655440018', 'IoT', 'industry', 'Internet of Things and connected devices', 0.93, 43),

-- Interests
('550e8400-e29b-41d4-a716-446655440019', 'Startup Strategy', 'interest', 'Business strategy for early-stage companies', 0.91, 112),
('550e8400-e29b-41d4-a716-446655440020', 'Scaling Teams', 'interest', 'Growing and managing larger organizations', 0.89, 98),
('550e8400-e29b-41d4-a716-446655440021', 'Innovation Management', 'interest', 'Driving innovation within organizations', 0.87, 76),
('550e8400-e29b-41d4-a716-446655440022', 'Digital Transformation', 'interest', 'Modernizing business processes with technology', 0.92, 89),
('550e8400-e29b-41d4-a716-446655440023', 'Venture Capital', 'interest', 'Investment strategies and startup funding', 0.94, 65),

-- Goals
('550e8400-e29b-41d4-a716-446655440024', 'Career Advancement', 'goal', 'Professional growth and promotion', 0.88, 156),
('550e8400-e29b-41d4-a716-446655440025', 'Technical Skills', 'goal', 'Improving technical competencies', 0.92, 134),
('550e8400-e29b-41d4-a716-446655440026', 'Network Building', 'goal', 'Expanding professional connections', 0.86, 167),
('550e8400-e29b-41d4-a716-446655440027', 'Business Development', 'goal', 'Growing company revenue and partnerships', 0.90, 123),
('550e8400-e29b-41d4-a716-446655440028', 'Exit Strategy', 'goal', 'Planning company acquisition or IPO', 0.95, 45);

-- Insert sample users (using mock UUIDs that would come from Supabase Auth)
INSERT INTO users (id, email, role, status, created_at, last_active_at, onboarded_at) VALUES
-- Mentors
('550e8400-e29b-41d4-a716-446655440101', 'sarah.chen@techstartup.com', 'mentor', 'active', '2024-01-15 10:30:00+00', '2024-12-08 14:22:00+00', '2024-01-16 09:15:00+00'),
('550e8400-e29b-41d4-a716-446655440102', 'mike.rodriguez@growthco.com', 'mentor', 'active', '2024-02-03 16:45:00+00', '2024-12-08 11:33:00+00', '2024-02-04 13:20:00+00'),
('550e8400-e29b-41d4-a716-446655440103', 'jennifer.kim@financeplus.com', 'mentor', 'active', '2024-01-28 09:12:00+00', '2024-12-07 16:45:00+00', '2024-01-29 11:30:00+00'),
('550e8400-e29b-41d4-a716-446655440104', 'david.wilson@techventures.com', 'mentor', 'active', '2024-03-10 14:20:00+00', '2024-12-08 09:15:00+00', '2024-03-11 10:45:00+00'),
('550e8400-e29b-41d4-a716-446655440105', 'emma.garcia@designstudio.com', 'mentor', 'active', '2024-02-20 11:30:00+00', '2024-12-08 13:20:00+00', '2024-02-21 14:15:00+00'),

-- Mentees
('550e8400-e29b-41d4-a716-446655440201', 'alex.thompson@edutech.com', 'mentee', 'active', '2024-08-15 12:00:00+00', '2024-12-08 10:30:00+00', '2024-08-16 09:45:00+00'),
('550e8400-e29b-41d4-a716-446655440202', 'maria.gonzalez@retailtech.com', 'mentee', 'active', '2024-09-02 15:30:00+00', '2024-12-08 12:15:00+00', '2024-09-03 11:20:00+00'),
('550e8400-e29b-41d4-a716-446655440203', 'david.park@healthtech.com', 'mentee', 'active', '2024-07-20 09:45:00+00', '2024-12-08 15:40:00+00', '2024-07-21 14:30:00+00'),
('550e8400-e29b-41d4-a716-446655440204', 'jessica.brown@fintech.com', 'mentee', 'active', '2024-10-05 13:20:00+00', '2024-12-08 08:50:00+00', '2024-10-06 16:15:00+00'),
('550e8400-e29b-41d4-a716-446655440205', 'carlos.rodriguez@aitech.com', 'mentee', 'active', '2024-09-18 11:15:00+00', '2024-12-08 14:25:00+00', '2024-09-19 10:30:00+00'),

-- Admin
('550e8400-e29b-41d4-a716-446655440301', 'admin@capitalfactory.com', 'admin', 'active', '2024-01-01 08:00:00+00', '2024-12-08 16:00:00+00', '2024-01-01 08:30:00+00');

-- Insert profiles for mentors
INSERT INTO profiles (
    id, user_id, first_name, last_name, display_name, bio, avatar_url, phone_number, linkedin_url,
    company, job_title, experience_years, location_city, location_state, timezone,
    mentor_years_experience, mentor_max_mentees, mentor_rate_per_hour, mentor_is_premium, mentor_min_reputation_required,
    skills, interests, industries, learning_objectives, communication_style, preferred_meeting_type, languages
) VALUES
(
    '550e8400-e29b-41d4-a716-446655440401',
    '550e8400-e29b-41d4-a716-446655440101',
    'Sarah', 'Chen', 'Sarah C.', 
    'VP of Engineering with 12+ years building scalable platforms. Previously led engineering teams at 3 successful exits including a $200M acquisition. Passionate about mentoring technical leaders and helping startups scale their engineering organizations.',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
    '+1-512-555-0101',
    'https://linkedin.com/in/sarahchen',
    'TechStartup Inc', 'VP of Engineering', 12,
    'Austin', 'TX', 'America/Chicago',
    8, 3, 200.00, true, 150,
    ARRAY['JavaScript', 'Python', 'Leadership', 'React', 'Node.js'],
    ARRAY['Startup Strategy', 'Scaling Teams', 'Innovation Management'],
    ARRAY['SaaS', 'FinTech', 'AI/ML'],
    ARRAY[], 'Direct and analytical', ARRAY['video', 'phone'], ARRAY['English', 'Mandarin']
),
(
    '550e8400-e29b-41d4-a716-446655440402',
    '550e8400-e29b-41d4-a716-446655440102',
    'Mike', 'Rodriguez', 'Mike R.', 
    'Growth expert who has scaled 5 startups from seed to Series B. Deep expertise in growth hacking, user acquisition, and building high-performing marketing teams. Currently Head of Growth at a unicorn startup.',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    '+1-512-555-0102',
    'https://linkedin.com/in/mikerodriguez',
    'GrowthCo', 'Head of Growth', 10,
    'Austin', 'TX', 'America/Chicago',
    6, 5, 150.00, false, 0,
    ARRAY['Marketing', 'Sales', 'Product Management', 'Data Science'],
    ARRAY['Startup Strategy', 'Digital Transformation'],
    ARRAY['SaaS', 'E-commerce', 'FinTech'],
    ARRAY[], 'Collaborative and data-driven', ARRAY['video', 'in_person'], ARRAY['English', 'Spanish']
),
(
    '550e8400-e29b-41d4-a716-446655440403',
    '550e8400-e29b-41d4-a716-446655440103',
    'Jennifer', 'Kim', 'Jennifer K.', 
    'CFO and finance executive with expertise in fundraising, financial modeling, and preparing companies for exit. Has raised over $100M across multiple rounds and led 2 successful acquisitions.',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
    '+1-512-555-0103',
    'https://linkedin.com/in/jenniferkim',
    'FinancePlus', 'CFO', 15,
    'Austin', 'TX', 'America/Chicago',
    10, 2, 250.00, true, 200,
    ARRAY['Fundraising', 'Leadership', 'Product Management'],
    ARRAY['Venture Capital', 'Startup Strategy'],
    ARRAY['FinTech', 'SaaS'],
    ARRAY[], 'Strategic and detail-oriented', ARRAY['video', 'phone'], ARRAY['English']
),
(
    '550e8400-e29b-41d4-a716-446655440404',
    '550e8400-e29b-41d4-a716-446655440104',
    'David', 'Wilson', 'David W.', 
    'Serial entrepreneur and investor with 3 exits under his belt. Currently partner at Austin Ventures focusing on B2B SaaS and deep tech. Passionate about helping entrepreneurs navigate the fundraising process.',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    '+1-512-555-0104',
    'https://linkedin.com/in/davidwilson',
    'Tech Ventures', 'Partner', 18,
    'Austin', 'TX', 'America/Chicago',
    12, 4, 300.00, true, 250,
    ARRAY['Fundraising', 'Leadership', 'Product Management'],
    ARRAY['Venture Capital', 'Innovation Management'],
    ARRAY['SaaS', 'AI/ML', 'Cybersecurity'],
    ARRAY[], 'Visionary and supportive', ARRAY['video', 'in_person'], ARRAY['English']
),
(
    '550e8400-e29b-41d4-a716-446655440405',
    '550e8400-e29b-41d4-a716-446655440105',
    'Emma', 'Garcia', 'Emma G.', 
    'Design leader with expertise in UX/UI, product design, and building design systems. Has led design teams at both early-stage startups and Fortune 500 companies.',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
    '+1-512-555-0105',
    'https://linkedin.com/in/emmagarcia',
    'Design Studio', 'Head of Design', 9,
    'Austin', 'TX', 'America/Chicago',
    5, 6, 125.00, false, 0,
    ARRAY['Product Management', 'Leadership'],
    ARRAY['Innovation Management', 'Digital Transformation'],
    ARRAY['SaaS', 'E-commerce'],
    ARRAY[], 'Creative and empathetic', ARRAY['video', 'in_person', 'chat'], ARRAY['English', 'Spanish']
);

-- Insert profiles for mentees
INSERT INTO profiles (
    id, user_id, first_name, last_name, display_name, bio, avatar_url, phone_number, linkedin_url,
    company, job_title, experience_years, location_city, location_state, timezone,
    mentee_career_stage, mentee_goals, mentee_budget_max,
    skills, interests, industries, learning_objectives, communication_style, preferred_meeting_type, languages
) VALUES
(
    '550e8400-e29b-41d4-a716-446655440501',
    '550e8400-e29b-41d4-a716-446655440201',
    'Alex', 'Thompson', 'Alex T.', 
    'CEO and founder of EdTech startup focused on personalized learning platforms. Former software engineer at Google. Looking to scale team and prepare for Series A fundraising.',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
    '+1-512-555-0201',
    'https://linkedin.com/in/alexthompson',
    'EdTech Solutions', 'CEO & Founder', 6,
    'Austin', 'TX', 'America/Chicago',
    'Series A', ARRAY['Scale engineering team', 'Fundraising preparation', 'Product-market fit'],
    5000.00,
    ARRAY['JavaScript', 'Python', 'Leadership'],
    ARRAY['Startup Strategy', 'Scaling Teams'],
    ARRAY['EdTech', 'SaaS'],
    ARRAY['Career Advancement', 'Business Development'], 'Analytical and direct', ARRAY['video', 'phone'], ARRAY['English']
),
(
    '550e8400-e29b-41d4-a716-446655440502',
    '550e8400-e29b-41d4-a716-446655440202',
    'Maria', 'Gonzalez', 'Maria G.', 
    'Founder of RetailTech platform connecting local artisans with consumers. MBA from UT Austin. Seeking guidance on go-to-market strategy and team building.',
    'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400',
    '+1-512-555-0202',
    'https://linkedin.com/in/mariagonzalez',
    'RetailTech Co', 'Founder', 3,
    'Austin', 'TX', 'America/Chicago',
    'Seed', ARRAY['Go-to-market strategy', 'Team building', 'User acquisition'],
    2500.00,
    ARRAY['Marketing', 'Product Management'],
    ARRAY['Digital Transformation', 'Network Building'],
    ARRAY['E-commerce', 'RetailTech'],
    ARRAY['Business Development', 'Network Building'], 'Collaborative and enthusiastic', ARRAY['video', 'in_person'], ARRAY['English', 'Spanish']
),
(
    '550e8400-e29b-41d4-a716-446655440503',
    '550e8400-e29b-41d4-a716-446655440203',
    'David', 'Park', 'David P.', 
    'CTO of HealthTech startup developing AI-powered diagnostic tools. Former principal engineer at Apple. Looking for guidance on technical leadership and scaling engineering culture.',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400',
    '+1-512-555-0203',
    'https://linkedin.com/in/davidpark',
    'HealthTech Innovations', 'CTO', 8,
    'Austin', 'TX', 'America/Chicago',
    'Series A', ARRAY['Technical leadership', 'Engineering culture', 'AI/ML implementation'],
    4000.00,
    ARRAY['Python', 'Data Science', 'Leadership'],
    ARRAY['Innovation Management', 'Scaling Teams'],
    ARRAY['HealthTech', 'AI/ML'],
    ARRAY['Technical Skills', 'Career Advancement'], 'Technical and methodical', ARRAY['video', 'chat'], ARRAY['English', 'Korean']
),
(
    '550e8400-e29b-41d4-a716-446655440504',
    '550e8400-e29b-41d4-a716-446655440204',
    'Jessica', 'Brown', 'Jessica B.', 
    'Co-founder of FinTech startup focused on SMB lending. Former investment banker at Goldman Sachs. Seeking mentorship on fundraising and financial modeling.',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
    '+1-512-555-0204',
    'https://linkedin.com/in/jessicabrown',
    'FinTech Solutions', 'Co-founder', 4,
    'Austin', 'TX', 'America/Chicago',
    'Seed', ARRAY['Fundraising', 'Financial modeling', 'Regulatory compliance'],
    3500.00,
    ARRAY['Fundraising', 'Product Management'],
    ARRAY['Venture Capital', 'Startup Strategy'],
    ARRAY['FinTech', 'SaaS'],
    ARRAY['Business Development', 'Network Building'], 'Detail-oriented and ambitious', ARRAY['video', 'phone'], ARRAY['English']
),
(
    '550e8400-e29b-41d4-a716-446655440505',
    '550e8400-e29b-41d4-a716-446655440205',
    'Carlos', 'Rodriguez', 'Carlos R.', 
    'Founder of AI-powered customer service platform. PhD in Computer Science from Stanford. Looking for guidance on product-market fit and scaling challenges.',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
    '+1-512-555-0205',
    'https://linkedin.com/in/carlosrodriguez',
    'AI Customer Solutions', 'Founder', 5,
    'Austin', 'TX', 'America/Chicago',
    'Pre-Series A', ARRAY['Product-market fit', 'Customer acquisition', 'Technical scaling'],
    3000.00,
    ARRAY['Python', 'Data Science', 'AI/ML'],
    ARRAY['Innovation Management', 'Digital Transformation'],
    ARRAY['AI/ML', 'SaaS'],
    ARRAY['Technical Skills', 'Business Development'], 'Innovative and research-focused', ARRAY['video', 'chat'], ARRAY['English', 'Spanish']
);

-- Insert admin profile
INSERT INTO profiles (
    id, user_id, first_name, last_name, display_name, bio, company, job_title, experience_years,
    location_city, location_state, timezone, skills, communication_style, preferred_meeting_type, languages
) VALUES
(
    '550e8400-e29b-41d4-a716-446655440601',
    '550e8400-e29b-41d4-a716-446655440301',
    'Admin', 'User', 'Admin', 
    'Platform administrator for Capital Factory mentoring system.',
    'Capital Factory', 'Platform Admin', 5,
    'Austin', 'TX', 'America/Chicago',
    ARRAY['Leadership', 'Product Management'],
    'Professional and efficient', ARRAY['video', 'chat'], ARRAY['English']
);

-- Insert profile tags (skills, interests, industries for users)
INSERT INTO profile_tags (profile_id, tag_id, proficiency_level, ai_confidence, user_verified) VALUES
-- Sarah Chen (Mentor) - Technical leadership
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440001', 5, 0.95, true), -- JavaScript
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440002', 4, 0.90, true), -- Python
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440003', 5, 0.98, true), -- Leadership
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440009', 5, 0.94, true), -- React
('550e8400-e29b-41d4-a716-446655440401', '550e8400-e29b-41d4-a716-446655440015', 5, 0.96, true), -- SaaS

-- Mike Rodriguez (Mentor) - Growth and marketing
('550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440006', 5, 0.97, true), -- Marketing
('550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440007', 4, 0.93, true), -- Sales
('550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440004', 4, 0.89, true), -- Product Management
('550e8400-e29b-41d4-a716-446655440402', '550e8400-e29b-41d4-a716-446655440014', 4, 0.91, true), -- E-commerce

-- Jennifer Kim (Mentor) - Finance and fundraising
('550e8400-e29b-41d4-a716-446655440403', '550e8400-e29b-41d4-a716-446655440008', 5, 0.98, true), -- Fundraising
('550e8400-e29b-41d4-a716-446655440403', '550e8400-e29b-41d4-a716-446655440003', 5, 0.96, true), -- Leadership
('550e8400-e29b-41d4-a716-446655440403', '550e8400-e29b-41d4-a716-446655440011', 5, 0.94, true), -- FinTech

-- Alex Thompson (Mentee) - EdTech CEO
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440001', 4, 0.87, true), -- JavaScript
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440002', 3, 0.85, true), -- Python
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440003', 3, 0.82, false), -- Leadership
('550e8400-e29b-41d4-a716-446655440501', '550e8400-e29b-41d4-a716-446655440013', 4, 0.92, true), -- EdTech

-- Maria Gonzalez (Mentee) - RetailTech founder
('550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440006', 3, 0.86, true), -- Marketing
('550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440004', 3, 0.84, false), -- Product Management
('550e8400-e29b-41d4-a716-446655440502', '550e8400-e29b-41d4-a716-446655440014', 4, 0.91, true); -- E-commerce

-- Insert reputation scores for all users
INSERT INTO reputation_scores (user_id, current_score, total_interactions, completed_bookings, average_rating, total_ratings) VALUES
-- Mentors (generally high reputation)
('550e8400-e29b-41d4-a716-446655440101', 285, 47, 42, 4.67, 38), -- Sarah Chen
('550e8400-e29b-41d4-a716-446655440102', 234, 31, 28, 4.43, 23), -- Mike Rodriguez
('550e8400-e29b-41d4-a716-446655440103', 312, 18, 17, 4.89, 16), -- Jennifer Kim
('550e8400-e29b-41d4-a716-446655440104', 298, 23, 21, 4.78, 19), -- David Wilson
('550e8400-e29b-41d4-a716-446655440105', 187, 25, 22, 4.32, 21), -- Emma Garcia

-- Mentees (moderate reputation)
('550e8400-e29b-41d4-a716-446655440201', 156, 12, 11, 4.25, 8), -- Alex Thompson
('550e8400-e29b-41d4-a716-446655440202', 143, 8, 7, 4.14, 7), -- Maria Gonzalez
('550e8400-e29b-41d4-a716-446655440203', 189, 15, 14, 4.43, 12), -- David Park
('550e8400-e29b-41d4-a716-446655440204', 178, 9, 8, 4.38, 8), -- Jessica Brown
('550e8400-e29b-41d4-a716-446655440205', 134, 6, 5, 4.20, 5), -- Carlos Rodriguez

-- Admin
('550e8400-e29b-41d4-a716-446655440301', 200, 0, 0, 0.00, 0); -- Admin

-- Insert AI matches with realistic scoring
INSERT INTO matches (
    id, mentor_id, mentee_id, ai_score, match_explanation, 
    skill_alignment_score, goal_alignment_score, availability_overlap_score, communication_compatibility_score,
    status, expires_at
) VALUES
-- High-quality matches
(
    '550e8400-e29b-41d4-a716-446655440701',
    '550e8400-e29b-41d4-a716-446655440101', -- Sarah Chen
    '550e8400-e29b-41d4-a716-446655440201', -- Alex Thompson
    87.5,
    '{"reasons": ["Strong technical leadership overlap", "EdTech experience valuable for scaling", "Both use similar tech stack"], "confidence": 0.91}',
    0.89, 0.85, 0.92, 0.84,
    'accepted', NOW() + INTERVAL '24 hours'
),
(
    '550e8400-e29b-41d4-a716-446655440702',
    '550e8400-e29b-41d4-a716-446655440102', -- Mike Rodriguez
    '550e8400-e29b-41d4-a716-446655440202', -- Maria Gonzalez
    91.2,
    '{"reasons": ["Perfect growth and marketing alignment", "E-commerce expertise directly relevant", "Similar communication styles"], "confidence": 0.94}',
    0.94, 0.91, 0.88, 0.92,
    'accepted', NOW() + INTERVAL '36 hours'
),
(
    '550e8400-e29b-41d4-a716-446655440703',
    '550e8400-e29b-41d4-a716-446655440103', -- Jennifer Kim
    '550e8400-e29b-41d4-a716-446655440204', -- Jessica Brown
    93.8,
    '{"reasons": ["Exceptional FinTech and fundraising alignment", "Both focus on financial modeling", "Similar analytical approach"], "confidence": 0.96}',
    0.96, 0.95, 0.89, 0.95,
    'pending', NOW() + INTERVAL '48 hours'
),

-- Moderate matches
(
    '550e8400-e29b-41d4-a716-446655440704',
    '550e8400-e29b-41d4-a716-446655440104', -- David Wilson
    '550e8400-e29b-41d4-a716-446655440205', -- Carlos Rodriguez
    78.4,
    '{"reasons": ["Strong AI/ML industry overlap", "Fundraising expertise needed", "Both strategic thinkers"], "confidence": 0.82}',
    0.81, 0.78, 0.74, 0.80,
    'pending', NOW() + INTERVAL '60 hours'
),
(
    '550e8400-e29b-41d4-a716-446655440705',
    '550e8400-e29b-41d4-a716-446655440105', -- Emma Garcia
    '550e8400-e29b-41d4-a716-446655440203', -- David Park
    72.6,
    '{"reasons": ["Product management skills complement technical leadership", "Both focus on user experience", "Design thinking valuable for healthcare"], "confidence": 0.76}',
    0.68, 0.73, 0.82, 0.77,
    'pending', NOW() + INTERVAL '72 hours'
);

-- Insert availability patterns
INSERT INTO availability (user_id, type, day_of_week, start_time, end_time, timezone, max_bookings_per_slot, buffer_time_minutes) VALUES
-- Sarah Chen - Tuesday/Thursday mornings and Friday afternoons
('550e8400-e29b-41d4-a716-446655440101', 'weekly_recurring', 2, '09:00', '12:00', 'America/Chicago', 2, 15),
('550e8400-e29b-41d4-a716-446655440101', 'weekly_recurring', 4, '09:00', '12:00', 'America/Chicago', 2, 15),
('550e8400-e29b-41d4-a716-446655440101', 'weekly_recurring', 5, '14:00', '17:00', 'America/Chicago', 1, 15),

-- Mike Rodriguez - Monday/Wednesday evenings, Saturday mornings
('550e8400-e29b-41d4-a716-446655440102', 'weekly_recurring', 1, '17:00', '20:00', 'America/Chicago', 3, 10),
('550e8400-e29b-41d4-a716-446655440102', 'weekly_recurring', 3, '17:00', '20:00', 'America/Chicago', 3, 10),
('550e8400-e29b-41d4-a716-446655440102', 'weekly_recurring', 6, '09:00', '13:00', 'America/Chicago', 2, 15),

-- Jennifer Kim - Tuesday/Thursday afternoons (premium pricing)
('550e8400-e29b-41d4-a716-446655440103', 'weekly_recurring', 2, '13:00', '16:00', 'America/Chicago', 1, 30),
('550e8400-e29b-41d4-a716-446655440103', 'weekly_recurring', 4, '13:00', '16:00', 'America/Chicago', 1, 30),

-- David Wilson - Monday/Friday mornings (exclusive sessions)
('550e8400-e29b-41d4-a716-446655440104', 'weekly_recurring', 1, '08:00', '11:00', 'America/Chicago', 1, 30),
('550e8400-e29b-41d4-a716-446655440104', 'weekly_recurring', 5, '08:00', '11:00', 'America/Chicago', 1, 30),

-- Emma Garcia - Most weekdays, flexible schedule
('550e8400-e29b-41d4-a716-446655440105', 'weekly_recurring', 1, '10:00', '16:00', 'America/Chicago', 2, 15),
('550e8400-e29b-41d4-a716-446655440105', 'weekly_recurring', 2, '10:00', '16:00', 'America/Chicago', 2, 15),
('550e8400-e29b-41d4-a716-446655440105', 'weekly_recurring', 3, '10:00', '16:00', 'America/Chicago', 2, 15),
('550e8400-e29b-41d4-a716-446655440105', 'weekly_recurring', 4, '10:00', '16:00', 'America/Chicago', 2, 15);

-- Insert sample bookings
INSERT INTO bookings (
    id, mentor_id, mentee_id, match_id, title, description, start_time, end_time, timezone,
    meeting_type, meeting_url, status, hourly_rate, total_cost, 
    mentor_confirmed_at, mentee_confirmed_at, mentor_rating, mentee_rating, mentor_feedback, mentee_feedback
) VALUES
-- Completed successful bookings
(
    '550e8400-e29b-41d4-a716-446655440801',
    '550e8400-e29b-41d4-a716-446655440101', -- Sarah Chen
    '550e8400-e29b-41d4-a716-446655440201', -- Alex Thompson
    '550e8400-e29b-41d4-a716-446655440701',
    'Technical Leadership & Scaling Discussion',
    'Discussing strategies for scaling engineering teams and building technical culture at EdTech startup.',
    '2024-12-03 15:00:00+00', '2024-12-03 16:00:00+00', 'America/Chicago',
    'video', 'https://meet.google.com/abc-defg-hij', 'completed', 200.00, 200.00,
    '2024-12-01 10:30:00+00', '2024-12-01 11:15:00+00', 5, 5,
    'Great session! Alex has a solid technical foundation and clear vision for scaling.',
    'Incredibly valuable insights on building engineering culture. Sarah''s advice was spot-on.'
),
(
    '550e8400-e29b-41d4-a716-446655440802',
    '550e8400-e29b-41d4-a716-446655440102', -- Mike Rodriguez
    '550e8400-e29b-41d4-a716-446655440202', -- Maria Gonzalez
    '550e8400-e29b-41d4-a716-446655440702',
    'Growth Strategy & Go-to-Market Planning',
    'Developing comprehensive go-to-market strategy for RetailTech platform launch.',
    '2024-12-05 18:00:00+00', '2024-12-05 19:00:00+00', 'America/Chicago',
    'video', 'https://zoom.us/j/123456789', 'completed', 150.00, 150.00,
    '2024-12-03 14:20:00+00', '2024-12-03 15:05:00+00', 4, 5,
    'Maria is very strategic and executed on recommendations quickly.',
    'Mike provided actionable growth strategies that we''re already implementing.'
),

-- Upcoming confirmed bookings
(
    '550e8400-e29b-41d4-a716-446655440803',
    '550e8400-e29b-41d4-a716-446655440103', -- Jennifer Kim
    '550e8400-e29b-41d4-a716-446655440204', -- Jessica Brown
    '550e8400-e29b-41d4-a716-446655440703',
    'Fundraising Strategy & Financial Modeling',
    'Preparing for Series A fundraising with focus on financial modeling and investor presentations.',
    '2024-12-10 14:00:00+00', '2024-12-10 15:30:00+00', 'America/Chicago',
    'video', 'https://meet.google.com/xyz-uvwx-rst', 'confirmed', 250.00, 375.00,
    '2024-12-08 09:30:00+00', '2024-12-08 10:15:00+00', NULL, NULL, NULL, NULL
),

-- Pending bookings
(
    '550e8400-e29b-41d4-a716-446655440804',
    '550e8400-e29b-41d4-a716-446655440104', -- David Wilson
    '550e8400-e29b-41d4-a716-446655440205', -- Carlos Rodriguez
    NULL,
    'AI Product Strategy & Investor Readiness',
    'Strategic discussion on positioning AI platform for institutional customers and preparing for funding.',
    '2024-12-12 09:00:00+00', '2024-12-12 10:00:00+00', 'America/Chicago',
    'video', NULL, 'pending', 300.00, 300.00,
    NULL, '2024-12-08 16:45:00+00', NULL, NULL, NULL, NULL
);

-- Insert notifications
INSERT INTO notifications (user_id, type, title, message, data, read_at) VALUES
-- Recent notifications for mentors
('550e8400-e29b-41d4-a716-446655440101', 'booking_confirmed', 'Booking Confirmed', 'Your mentoring session with Alex Thompson has been confirmed for Dec 3rd.', '{"booking_id": "550e8400-e29b-41d4-a716-446655440801"}', '2024-12-01 11:20:00+00'),
('550e8400-e29b-41d4-a716-446655440102', 'match_found', 'New Match Available', 'You have a new 91% match with Maria Gonzalez (RetailTech founder).', '{"match_id": "550e8400-e29b-41d4-a716-446655440702"}', '2024-11-28 09:15:00+00'),
('550e8400-e29b-41d4-a716-446655440103', 'booking_request', 'New Booking Request', 'Jessica Brown has requested a 90-minute session on fundraising strategy.', '{"booking_id": "550e8400-e29b-41d4-a716-446655440803"}', NULL),

-- Recent notifications for mentees
('550e8400-e29b-41d4-a716-446655440201', 'reputation_update', 'Reputation Updated', 'Your reputation score increased to 156 (+12 points) after your recent session.', '{"old_score": 144, "new_score": 156}', '2024-12-03 17:30:00+00'),
('550e8400-e29b-41d4-a716-446655440202', 'booking_reminder', 'Session Reminder', 'Your mentoring session with Mike Rodriguez is tomorrow at 6:00 PM.', '{"booking_id": "550e8400-e29b-41d4-a716-446655440802"}', '2024-12-04 10:00:00+00'),
('550e8400-e29b-41d4-a716-446655440204', 'match_found', 'Perfect Match Found!', 'You have a 94% match with Jennifer Kim - FinTech and fundraising expert!', '{"match_id": "550e8400-e29b-41d4-a716-446655440703"}', '2024-12-07 14:20:00+00');

-- Insert sample user analytics (last 30 days)
INSERT INTO user_analytics (user_id, date, sessions_count, time_spent_minutes, bookings_created, bookings_completed, matches_received, matches_accepted, profile_views, revenue_generated) VALUES
-- Sarah Chen analytics
('550e8400-e29b-41d4-a716-446655440101', '2024-12-08', 3, 75, 0, 1, 2, 1, 12, 200.00),
('550e8400-e29b-41d4-a716-446655440101', '2024-12-07', 2, 45, 1, 0, 1, 0, 8, 0.00),
('550e8400-e29b-41d4-a716-446655440101', '2024-12-06', 1, 30, 0, 0, 0, 0, 5, 0.00),

-- Mike Rodriguez analytics
('550e8400-e29b-41d4-a716-446655440102', '2024-12-08', 2, 60, 0, 0, 1, 1, 15, 0.00),
('550e8400-e29b-41d4-a716-446655440102', '2024-12-07', 1, 25, 0, 1, 0, 0, 7, 150.00),

-- Alex Thompson analytics
('550e8400-e29b-41d4-a716-446655440201', '2024-12-08', 4, 120, 1, 0, 0, 0, 3, 0.00),
('550e8400-e29b-41d4-a716-446655440201', '2024-12-07', 2, 85, 0, 1, 1, 1, 6, 0.00);

-- Insert platform analytics (last 30 days sample)
INSERT INTO platform_analytics (
    date, total_users, active_users, new_signups, new_mentors, new_mentees,
    total_matches, successful_matches, total_bookings, completed_bookings, 
    cancelled_bookings, total_revenue, average_session_duration_minutes
) VALUES
('2024-12-08', 11, 8, 0, 0, 0, 5, 2, 4, 2, 0, 350.00, 67),
('2024-12-07', 11, 6, 0, 0, 0, 5, 2, 4, 3, 0, 550.00, 72),
('2024-12-06', 11, 4, 0, 0, 0, 4, 2, 3, 2, 1, 200.00, 58),
('2024-12-05', 11, 7, 0, 0, 0, 3, 2, 3, 3, 0, 450.00, 68),
('2024-12-04', 11, 5, 1, 0, 1, 3, 1, 2, 1, 0, 150.00, 45);
