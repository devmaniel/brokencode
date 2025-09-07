/*
  # Add test_cases and improvements columns to solutions table

  1. Changes
    - Add test_cases column to solutions table if it doesn't exist
    - Add improvements column to solutions table if it doesn't exist
    
  2. Security
    - Uses DO block with conditional checks to ensure idempotent migration
    - Safe to run multiple times without errors
*/

DO $$
BEGIN
  -- Add test_cases column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'solutions' AND column_name = 'test_cases'
  ) THEN
    ALTER TABLE solutions ADD COLUMN test_cases text;
  END IF;

  -- Add improvements column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'solutions' AND column_name = 'improvements'
  ) THEN
    ALTER TABLE solutions ADD COLUMN improvements text;
  END IF;
END $$;