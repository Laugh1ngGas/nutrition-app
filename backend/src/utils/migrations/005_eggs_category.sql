-- Eggs were filed under "dairy" because USDA groups "Dairy and Egg Products"
-- together. The seed keeps an existing category, so fix the rows already there:
-- the foods linked to USDA's egg entries (whole, white, yolk).
-- Safe to run more than once.
--   npm run db:migrate -- src/utils/migrations/005_eggs_category.sql
-- or paste into the Supabase SQL editor.

UPDATE foods SET category = 'eggs', updated_at = NOW()
WHERE category = 'dairy'
  AND external_id IN ('fdc:171287', 'fdc:172183', 'fdc:172184');
