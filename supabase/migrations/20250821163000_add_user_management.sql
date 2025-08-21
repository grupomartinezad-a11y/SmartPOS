/*
          # [Feature] User Management
          Adds the necessary database structures and logic to support inviting and managing users within a company.

          ## Query Description: 
          This migration introduces a 'status' column to the profiles table to track user states (e.g., 'pending', 'active').
          It also enhances the 'handle_new_user' function to intelligently handle both new company sign-ups and invitations for existing companies.
          This change is safe and does not risk existing data.

          ## Metadata:
          - Schema-Category: "Structural"
          - Impact-Level: "Low"
          - Requires-Backup: false
          - Reversible: true
          
          ## Structure Details:
          - Table 'profiles': Adds 'status' column.
          - Function 'handle_new_user': Logic updated.
          
          ## Security Implications:
          - RLS Status: Unchanged
          - Policy Changes: No
          - Auth Requirements: This prepares the DB for a secure invitation flow.
          
          ## Performance Impact:
          - Indexes: None
          - Triggers: 'on_auth_user_created' trigger logic is modified but impact is negligible.
          - Estimated Impact: Low.
          */

-- Add a status column to profiles to track invited vs active users.
ALTER TABLE public.profiles
ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';

-- Update existing users to be 'active'.
-- This ensures the first admin of a company is active.
UPDATE public.profiles
SET status = 'active';


-- Recreate the function to handle both new sign-ups and invites.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  company_id_to_set UUID;
  user_role_to_set TEXT;
  user_name_to_set TEXT;
BEGIN
  -- Check if the user is being created via an invitation (metadata from edge function)
  IF (new.raw_user_meta_data->>'company_id') IS NOT NULL THEN
    -- This is an invited user joining an existing company.
    company_id_to_set := (new.raw_user_meta_data->>'company_id')::UUID;
    user_role_to_set := (new.raw_user_meta_data->>'role')::TEXT;
    user_name_to_set := (new.raw_user_meta_data->>'name')::TEXT;
    
    INSERT INTO public.profiles (id, name, company_id, role, status)
    VALUES (
      new.id,
      user_name_to_set,
      company_id_to_set,
      user_role_to_set,
      'active' -- User becomes active once they accept the invite and sign up.
    );

  -- Check if the user is signing up and creating a new company
  ELSIF (new.raw_user_meta_data->>'company_name') IS NOT NULL THEN
    -- This is a new user creating a new company.
    INSERT INTO public.companies (name)
    VALUES ((new.raw_user_meta_data->>'company_name')::TEXT)
    RETURNING id INTO company_id_to_set;

    INSERT INTO public.profiles (id, name, company_id, role, status)
    VALUES (
      new.id,
      (new.raw_user_meta_data->>'name')::TEXT,
      company_id_to_set,
      'admin', -- The creator of a company is always an admin.
      'active'
    );
  END IF;
  
  RETURN new;
END;
$$;

-- The trigger remains the same, but now calls the updated function.
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
