/*
  # Create user system tables for BrokenCode.Bounty platform

  1. New Tables
    - `profiles` - User profile information with username, email, level, XP, balance, etc.
    - `user_stats` - User statistics for tracking submissions, bounties, and performance  
    - `badges` - Available badges in the system
    - `user_badges` - Junction table linking users to their earned badges
    - `code_submissions` - Code submissions with bounties and voting
    - `solutions` - Solutions submitted for code submissions
    - `comments` - Comments on code submissions

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Public read access where appropriate for community features

  3. Performance
    - Indexes on frequently queried columns
    - Foreign key constraints for data integrity
    - Automatic timestamp updates via triggers

  4. Default Data
    - Sample badges to get the system started
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  avatar_url text,
  level integer DEFAULT 1,
  xp integer DEFAULT 0,
  balance numeric(10,2) DEFAULT 100.00,
  total_earned numeric(10,2) DEFAULT 0.00,
  rank text DEFAULT 'Code Newbie',
  joined_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_stats table
CREATE TABLE IF NOT EXISTS user_stats (
  user_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  code_submissions integer DEFAULT 0,
  bounties_hunted integer DEFAULT 0,
  successful_fixes integer DEFAULT 0,
  total_votes integer DEFAULT 0,
  average_rating numeric(3,2) DEFAULT 0,
  streak_days integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL,
  rarity text NOT NULL CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  category text NOT NULL CHECK (category IN ('code-creator', 'bounty-hunter', 'community', 'achievement'))
);

-- Create user_badges table
CREATE TABLE IF NOT EXISTS user_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id uuid REFERENCES badges(id) ON DELETE CASCADE,
  unlocked_at timestamptz DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- Create code_submissions table
CREATE TABLE IF NOT EXISTS code_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  code text NOT NULL,
  language text NOT NULL,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  bounty numeric(10,2) DEFAULT 0,
  votes integer DEFAULT 0,
  status text DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'solved', 'closed')),
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'nightmare')),
  tags text[] DEFAULT '{}',
  views integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create solutions table
CREATE TABLE IF NOT EXISTS solutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES code_submissions(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  code text NOT NULL,
  description text NOT NULL,
  explanation text NOT NULL,
  votes integer DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'under_review')),
  bounty_awarded numeric(10,2),
  is_editable boolean DEFAULT true,
  creator_comment text,
  created_at timestamptz DEFAULT now(),
  submitted_at timestamptz DEFAULT now(),
  reviewed_at timestamptz
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES code_submissions(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  votes integer DEFAULT 0,
  parent_id uuid REFERENCES comments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_code_submissions_author_id ON code_submissions(author_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_status ON code_submissions(status);
CREATE INDEX IF NOT EXISTS idx_code_submissions_difficulty ON code_submissions(difficulty);
CREATE INDEX IF NOT EXISTS idx_code_submissions_language ON code_submissions(language);
CREATE INDEX IF NOT EXISTS idx_code_submissions_created_at ON code_submissions(created_at);
CREATE INDEX IF NOT EXISTS idx_solutions_submission_id ON solutions(submission_id);
CREATE INDEX IF NOT EXISTS idx_solutions_author_id ON solutions(author_id);
CREATE INDEX IF NOT EXISTS idx_solutions_status ON solutions(status);
CREATE INDEX IF NOT EXISTS idx_comments_submission_id ON comments(submission_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_badge_id ON user_badges(badge_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE solutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- User stats policies
CREATE POLICY "User stats are viewable by everyone"
  ON user_stats
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can update own stats"
  ON user_stats
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own stats"
  ON user_stats
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Badges policies
CREATE POLICY "Badges are viewable by everyone"
  ON badges
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Only authenticated users can manage badges"
  ON badges
  FOR ALL
  TO authenticated
  USING (true);

-- User badges policies
CREATE POLICY "User badges are viewable by everyone"
  ON user_badges
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can manage own badges"
  ON user_badges
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

-- Code submissions policies
CREATE POLICY "Code submissions are viewable by everyone"
  ON code_submissions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can create code submissions"
  ON code_submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own code submissions"
  ON code_submissions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own code submissions"
  ON code_submissions
  FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Solutions policies
CREATE POLICY "Solutions are viewable by everyone"
  ON solutions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can create solutions"
  ON solutions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own solutions"
  ON solutions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Submission authors can update solution status"
  ON solutions
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT author_id FROM code_submissions WHERE id = submission_id
    )
  );

-- Comments policies
CREATE POLICY "Comments are viewable by everyone"
  ON comments
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can create comments"
  ON comments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update own comments"
  ON comments
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Users can delete own comments"
  ON comments
  FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Create trigger function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add update triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_stats_updated_at
  BEFORE UPDATE ON user_stats
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_code_submissions_updated_at
  BEFORE UPDATE ON code_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to increment user code submissions
CREATE OR REPLACE FUNCTION increment_user_code_submissions(user_id uuid)
RETURNS void AS $$
BEGIN
  INSERT INTO user_stats (user_id, code_submissions)
  VALUES (user_id, 1)
  ON CONFLICT (user_id)
  DO UPDATE SET 
    code_submissions = user_stats.code_submissions + 1,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert some default badges with proper UUIDs
INSERT INTO badges (id, name, description, icon, rarity, category) VALUES
  ('11111111-1111-1111-1111-111111111111', 'First Submission', 'Submit your first code horror story', 'FileText', 'common', 'code-creator'),
  ('22222222-2222-2222-2222-222222222222', 'Bounty Hunter', 'Successfully fix your first bounty', 'Target', 'common', 'bounty-hunter'),
  ('33333333-3333-3333-3333-333333333333', 'Community Helper', 'Help 10 fellow developers', 'Users', 'rare', 'community'),
  ('44444444-4444-4444-4444-444444444444', 'Code Master', 'Reach level 10', 'Crown', 'epic', 'achievement'),
  ('55555555-5555-5555-5555-555555555555', 'Legend', 'Earn 10,000 XP', 'Star', 'legendary', 'achievement')
ON CONFLICT (id) DO NOTHING;