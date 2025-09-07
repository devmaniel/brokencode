/*
  # Add test_cases and improvements columns to solutions table

  1. Changes
    - Add test_cases column to store test cases for solutions
    - Add improvements column to store additional improvement suggestions
    
  2. Implementation
    - Use DO block to check if columns exist before adding them
    - This ensures the migration is idempotent and can be run multiple times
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