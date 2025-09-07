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