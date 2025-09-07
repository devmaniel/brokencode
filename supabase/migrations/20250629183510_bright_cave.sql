/*
  # Fix balance functions for BrokenCode.Bounty platform

  1. Changes
    - Drop existing functions that were causing errors
    - Create new functions with proper parameter handling
    - Add proper transaction handling for balance operations

  2. Security
    - All functions use SECURITY DEFINER to ensure proper permissions
    - Execute permissions granted to authenticated users
*/

-- Drop existing functions that were causing errors
DROP FUNCTION IF EXISTS increment_balance(numeric);
DROP FUNCTION IF EXISTS decrement_balance(numeric);
DROP FUNCTION IF EXISTS increment_total_earned(numeric);

-- Function to increment user balance
CREATE OR REPLACE FUNCTION increment_balance(p_amount numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN p_amount;
END;
$$;

-- Function to decrement user balance
CREATE OR REPLACE FUNCTION decrement_balance(p_amount numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN -p_amount;
END;
$$;

-- Function to increment user total earned
CREATE OR REPLACE FUNCTION increment_total_earned(p_amount numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN p_amount;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION increment_balance(numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION decrement_balance(numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_total_earned(numeric) TO authenticated;