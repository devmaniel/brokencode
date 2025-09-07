/*
  # Fix RPC Functions for User Statistics

  1. Changes
    - Drop and recreate increment_user_code_submissions function to fix ambiguous column reference
    - Add new increment_user_bounties_hunted function
    - Add new increment_user_successful_fixes function
    - Grant execute permissions to authenticated users

  2. Security
    - All functions use SECURITY DEFINER to ensure proper access control
    - Execute permissions granted only to authenticated users
*/

-- Drop existing function first to avoid parameter name change error
DROP FUNCTION IF EXISTS increment_user_code_submissions(uuid);

-- Function to increment user code submissions
CREATE OR REPLACE FUNCTION increment_user_code_submissions(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO user_stats (user_id, code_submissions, updated_at)
  VALUES (p_user_id, 1, now())
  ON CONFLICT (user_id)
  DO UPDATE SET 
    code_submissions = user_stats.code_submissions + 1,
    updated_at = now();
END;
$$;

-- Function to increment user bounties hunted
CREATE OR REPLACE FUNCTION increment_user_bounties_hunted(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO user_stats (user_id, bounties_hunted, updated_at)
  VALUES (p_user_id, 1, now())
  ON CONFLICT (user_id)
  DO UPDATE SET 
    bounties_hunted = user_stats.bounties_hunted + 1,
    updated_at = now();
END;
$$;

-- Function to increment user successful fixes
CREATE OR REPLACE FUNCTION increment_user_successful_fixes(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO user_stats (user_id, successful_fixes, updated_at)
  VALUES (p_user_id, 1, now())
  ON CONFLICT (user_id)
  DO UPDATE SET 
    successful_fixes = user_stats.successful_fixes + 1,
    updated_at = now();
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION increment_user_code_submissions(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_user_bounties_hunted(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_user_successful_fixes(uuid) TO authenticated;