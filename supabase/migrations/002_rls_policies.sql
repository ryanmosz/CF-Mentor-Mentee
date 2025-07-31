-- Row Level Security Policies for Capital Factory Platform
-- Migration: 002_rls_policies.sql
-- Description: Comprehensive RLS policies with reputation-based access control

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role AS $$
BEGIN
  RETURN (
    SELECT role 
    FROM public.users 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get current user's reputation score
CREATE OR REPLACE FUNCTION public.get_current_user_reputation()
RETURNS INTEGER AS $$
BEGIN
  RETURN COALESCE(
    (SELECT current_score 
     FROM public.reputation_scores 
     WHERE user_id = auth.uid()),
    100 -- Default reputation for new users
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is admin or staff
CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN get_current_user_role() IN ('admin', 'staff');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users table policies
DROP POLICY IF EXISTS "Users can view their own record" ON public.users;
CREATE POLICY "Users can view their own record"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own record" ON public.users;
CREATE POLICY "Users can update their own record"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admin and staff can view all users" ON public.users;
CREATE POLICY "Admin and staff can view all users"
  ON public.users FOR SELECT
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "Admin and staff can update all users" ON public.users;
CREATE POLICY "Admin and staff can update all users"
  ON public.users FOR UPDATE
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "Admin can insert users" ON public.users;
CREATE POLICY "Admin can insert users"
  ON public.users FOR INSERT
  WITH CHECK (get_current_user_role() = 'admin');

-- Profiles table policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Mentees can view mentor profiles" ON public.profiles;
CREATE POLICY "Mentees can view mentor profiles"
  ON public.profiles FOR SELECT
  USING (
    get_current_user_role() = 'mentee' AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = profiles.user_id AND role = 'mentor'
    )
  );

DROP POLICY IF EXISTS "Mentors can view mentee profiles with reputation check" ON public.profiles;
CREATE POLICY "Mentors can view mentee profiles with reputation check"
  ON public.profiles FOR SELECT
  USING (
    get_current_user_role() = 'mentor' AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = profiles.user_id AND role = 'mentee'
    ) AND
    -- Premium mentors can set minimum reputation requirements
    (
      mentor_is_premium = FALSE OR 
      mentor_min_reputation_required <= get_current_user_reputation()
    )
  );

DROP POLICY IF EXISTS "Admin and staff can manage all profiles" ON public.profiles;
CREATE POLICY "Admin and staff can manage all profiles"
  ON public.profiles FOR ALL
  USING (is_admin_or_staff());

-- Tags table policies (public read, admin write)
DROP POLICY IF EXISTS "Anyone can view tags" ON public.tags;
CREATE POLICY "Anyone can view tags"
  ON public.tags FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin can manage tags" ON public.tags;
CREATE POLICY "Admin can manage tags"
  ON public.tags FOR ALL
  USING (get_current_user_role() = 'admin');

-- Profile tags policies
DROP POLICY IF EXISTS "Users can view their own profile tags" ON public.profile_tags;
CREATE POLICY "Users can view their own profile tags"
  ON public.profile_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = profile_tags.profile_id AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can manage their own profile tags" ON public.profile_tags;
CREATE POLICY "Users can manage their own profile tags"
  ON public.profile_tags FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = profile_tags.profile_id AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Others can view profile tags for visible profiles" ON public.profile_tags;
CREATE POLICY "Others can view profile tags for visible profiles"
  ON public.profile_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.users u ON p.user_id = u.id
      WHERE p.id = profile_tags.profile_id AND
      (
        -- Mentees can see mentor profile tags
        (get_current_user_role() = 'mentee' AND u.role = 'mentor') OR
        -- Mentors can see mentee profile tags (with reputation check)
        (get_current_user_role() = 'mentor' AND u.role = 'mentee' AND
         (p.mentor_is_premium = FALSE OR p.mentor_min_reputation_required <= get_current_user_reputation())) OR
        -- Admin/staff can see all
        is_admin_or_staff()
      )
    )
  );

-- Reputation scores policies
DROP POLICY IF EXISTS "Users can view their own reputation" ON public.reputation_scores;
CREATE POLICY "Users can view their own reputation"
  ON public.reputation_scores FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view reputation of users they interact with" ON public.reputation_scores;
CREATE POLICY "Users can view reputation of users they interact with"
  ON public.reputation_scores FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE (m.mentor_id = auth.uid() AND m.mentee_id = reputation_scores.user_id) OR
            (m.mentee_id = auth.uid() AND m.mentor_id = reputation_scores.user_id)
    ) OR
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE (b.mentor_id = auth.uid() AND b.mentee_id = reputation_scores.user_id) OR
            (b.mentee_id = auth.uid() AND b.mentor_id = reputation_scores.user_id)
    )
  );

DROP POLICY IF EXISTS "Admin and staff can manage all reputation scores" ON public.reputation_scores;
CREATE POLICY "Admin and staff can manage all reputation scores"
  ON public.reputation_scores FOR ALL
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "System can insert reputation scores" ON public.reputation_scores;
CREATE POLICY "System can insert reputation scores"
  ON public.reputation_scores FOR INSERT
  WITH CHECK (TRUE); -- Handled by functions

DROP POLICY IF EXISTS "System can update reputation scores" ON public.reputation_scores;
CREATE POLICY "System can update reputation scores"
  ON public.reputation_scores FOR UPDATE
  USING (TRUE); -- Handled by functions

-- Reputation history policies
DROP POLICY IF EXISTS "Users can view their own reputation history" ON public.reputation_history;
CREATE POLICY "Users can view their own reputation history"
  ON public.reputation_history FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admin and staff can view all reputation history" ON public.reputation_history;
CREATE POLICY "Admin and staff can view all reputation history"
  ON public.reputation_history FOR ALL
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "System can insert reputation history" ON public.reputation_history;
CREATE POLICY "System can insert reputation history"
  ON public.reputation_history FOR INSERT
  WITH CHECK (TRUE); -- Handled by functions

-- Matches table policies
DROP POLICY IF EXISTS "Users can view their own matches" ON public.matches;
CREATE POLICY "Users can view their own matches"
  ON public.matches FOR SELECT
  USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

DROP POLICY IF EXISTS "Users can update their own matches" ON public.matches;
CREATE POLICY "Users can update their own matches"
  ON public.matches FOR UPDATE
  USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

DROP POLICY IF EXISTS "System can create matches" ON public.matches;
CREATE POLICY "System can create matches"
  ON public.matches FOR INSERT
  WITH CHECK (
    -- Only allow creating matches between mentor and mentee roles
    EXISTS (
      SELECT 1 FROM public.users u1, public.users u2
      WHERE u1.id = matches.mentor_id AND u1.role = 'mentor' AND
            u2.id = matches.mentee_id AND u2.role = 'mentee'
    )
  );

DROP POLICY IF EXISTS "Admin and staff can manage all matches" ON public.matches;
CREATE POLICY "Admin and staff can manage all matches"
  ON public.matches FOR ALL
  USING (is_admin_or_staff());

-- Availability table policies
DROP POLICY IF EXISTS "Users can manage their own availability" ON public.availability;
CREATE POLICY "Users can manage their own availability"
  ON public.availability FOR ALL
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Others can view availability for matching" ON public.availability;
CREATE POLICY "Others can view availability for matching"
  ON public.availability FOR SELECT
  USING (
    -- Allow viewing for potential matches based on user role
    (get_current_user_role() = 'mentee' AND 
     EXISTS (SELECT 1 FROM public.users WHERE id = availability.user_id AND role = 'mentor')) OR
    (get_current_user_role() = 'mentor' AND 
     EXISTS (SELECT 1 FROM public.users WHERE id = availability.user_id AND role = 'mentee')) OR
    is_admin_or_staff()
  );

-- Bookings table policies
DROP POLICY IF EXISTS "Users can view their own bookings" ON public.bookings;
CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

DROP POLICY IF EXISTS "Users can create bookings they're part of" ON public.bookings;
CREATE POLICY "Users can create bookings they're part of"
  ON public.bookings FOR INSERT
  WITH CHECK (
    auth.uid() = mentor_id OR auth.uid() = mentee_id
  );

DROP POLICY IF EXISTS "Users can update their own bookings" ON public.bookings;
CREATE POLICY "Users can update their own bookings"
  ON public.bookings FOR UPDATE
  USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

DROP POLICY IF EXISTS "Admin and staff can manage all bookings" ON public.bookings;
CREATE POLICY "Admin and staff can manage all bookings"
  ON public.bookings FOR ALL
  USING (is_admin_or_staff());

-- Notifications table policies
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
CREATE POLICY "System can create notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (TRUE); -- System generates notifications

DROP POLICY IF EXISTS "Admin can manage all notifications" ON public.notifications;
CREATE POLICY "Admin can manage all notifications"
  ON public.notifications FOR ALL
  USING (get_current_user_role() = 'admin');

-- User analytics policies
DROP POLICY IF EXISTS "Users can view their own analytics" ON public.user_analytics;
CREATE POLICY "Users can view their own analytics"
  ON public.user_analytics FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admin and staff can view all user analytics" ON public.user_analytics;
CREATE POLICY "Admin and staff can view all user analytics"
  ON public.user_analytics FOR ALL
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "System can manage user analytics" ON public.user_analytics;
CREATE POLICY "System can manage user analytics"
  ON public.user_analytics FOR ALL
  USING (TRUE); -- System manages analytics

-- Platform analytics policies (admin only)
DROP POLICY IF EXISTS "Admin and staff can view platform analytics" ON public.platform_analytics;
CREATE POLICY "Admin and staff can view platform analytics"
  ON public.platform_analytics FOR SELECT
  USING (is_admin_or_staff());

DROP POLICY IF EXISTS "Admin can manage platform analytics" ON public.platform_analytics;
CREATE POLICY "Admin can manage platform analytics"
  ON public.platform_analytics FOR ALL
  USING (get_current_user_role() = 'admin');

-- Audit logs policies (admin only)
DROP POLICY IF EXISTS "Admin can view audit logs" ON public.audit_logs;
CREATE POLICY "Admin can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (get_current_user_role() = 'admin');

DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;
CREATE POLICY "System can insert audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (TRUE); -- System creates audit logs

-- Advanced policies for premium mentor access
DROP POLICY IF EXISTS "Premium mentors require minimum reputation" ON public.matches;
CREATE POLICY "Premium mentors require minimum reputation"
  ON public.matches FOR INSERT
  WITH CHECK (
    NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = matches.mentor_id AND 
            p.mentor_is_premium = TRUE AND
            COALESCE(
              (SELECT current_score FROM public.reputation_scores WHERE user_id = matches.mentee_id),
              100
            ) < p.mentor_min_reputation_required
    )
  );

-- Function to automatically create user record on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, role, status)
  VALUES (new.id, new.email, 'mentee', 'pending');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update profile completion score
CREATE OR REPLACE FUNCTION public.update_profile_completion()
RETURNS TRIGGER AS $$
BEGIN
  NEW.profile_completion_score := calculate_profile_completion(NEW);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update profile completion score
DROP TRIGGER IF EXISTS update_profile_completion_trigger ON public.profiles;
CREATE TRIGGER update_profile_completion_trigger
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_profile_completion();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION public.create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log for important tables
  IF TG_TABLE_NAME IN ('users', 'profiles', 'bookings', 'matches', 'reputation_scores') THEN
    INSERT INTO public.audit_logs (
      user_id,
      action,
      table_name,
      record_id,
      old_values,
      new_values
    ) VALUES (
      auth.uid(),
      TG_OP,
      TG_TABLE_NAME,
      COALESCE(NEW.id, OLD.id),
      CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
      CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit log triggers
DROP TRIGGER IF EXISTS audit_users_trigger ON public.users;
CREATE TRIGGER audit_users_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.create_audit_log();

DROP TRIGGER IF EXISTS audit_profiles_trigger ON public.profiles;
CREATE TRIGGER audit_profiles_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.create_audit_log();

DROP TRIGGER IF EXISTS audit_bookings_trigger ON public.bookings;
CREATE TRIGGER audit_bookings_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.create_audit_log();

DROP TRIGGER IF EXISTS audit_matches_trigger ON public.matches;
CREATE TRIGGER audit_matches_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION public.create_audit_log();

DROP TRIGGER IF EXISTS audit_reputation_trigger ON public.reputation_scores;
CREATE TRIGGER audit_reputation_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.reputation_scores
  FOR EACH ROW EXECUTE FUNCTION public.create_audit_log();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
