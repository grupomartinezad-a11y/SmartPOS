/*
          # [Feature] Add User Status and Invitation Tracking
          This migration adds support for a user invitation system by adding a 'status' and 'invited_at' column to the profiles table.

          ## Query Description: 
          This operation alters the 'profiles' table. It is non-destructive and adds new columns with default values, so it should not impact existing data. All current users will be marked as 'active'.

          ## Metadata:
          - Schema-Category: "Structural"
          - Impact-Level: "Low"
          - Requires-Backup: false
          - Reversible: true

          ## Structure Details:
          - Table 'profiles':
            - Adds column 'status' (TEXT) with a default of 'active'.
            - Adds column 'invited_at' (TIMESTAMPTZ).

          ## Security Implications:
          - RLS Status: Unchanged.
          - Policy Changes: No.
          - Auth Requirements: None.

          ## Performance Impact:
          - Indexes: None added.
          - Triggers: None added.
          - Estimated Impact: Negligible.
          */

ALTER TABLE public.profiles
ADD COLUMN status TEXT NOT NULL DEFAULT 'active',
ADD COLUMN invited_at TIMESTAMPTZ;

-- Update existing users to have an active status if they don't already
UPDATE public.profiles
SET status = 'active'
WHERE status IS NULL;
