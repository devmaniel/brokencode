/*
  # Add test cases and improvements fields to solutions table

  1. Changes
    - Add `test_cases` column to store optional test cases provided by solution authors
    - Add `improvements` column to store additional improvement suggestions
    - Both fields are optional (nullable) text fields

  2. Security
    - No changes to RLS policies needed as these are just additional data fields
    - Existing policies will cover these new columns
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