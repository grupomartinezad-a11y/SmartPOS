/*
# [Fix] Update RLS Policy for Company Creation
This migration corrects the Row Level Security (RLS) policy on the `companies` table to allow new authenticated users to create their own company during the sign-up process. The previous policy was too restrictive, causing the sign-up to fail.

## Query Description:
This operation modifies security policies. It first removes the existing policies on the `companies` table and then creates new ones. The new `INSERT` policy is more permissive, while the `SELECT`, `UPDATE`, and `DELETE` policies remain secure, ensuring tenants can only access their own data. This change is essential for the SaaS multi-tenant sign-up functionality.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Medium"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table Affected: `public.companies`
- Policies Affected: ALL policies on the table.

## Security Implications:
- RLS Status: Enabled
- Policy Changes: Yes. The `INSERT` policy is being relaxed to allow any authenticated user to create a company. This is a controlled risk necessary for the sign-up flow. The `ALL` policy ensures that once a company is created, only its members can access it.
- Auth Requirements: `authenticated` role.
*/

-- Step 1: Remove existing, potentially incorrect policies on the companies table.
-- We use DROP POLICY IF EXISTS to avoid errors if the policy names differ from the original migration.
DROP POLICY IF EXISTS "Users can manage their own company" ON public.companies;
DROP POLICY IF EXISTS "Users can view their own company" ON public.companies;
DROP POLICY IF EXISTS "Users can insert their own company" ON public.companies;
DROP POLICY IF EXISTS "Users can manage their own company data" ON public.companies;
DROP POLICY IF EXISTS "Authenticated users can create companies" ON public.companies;


-- Step 2: Create a new, permissive policy for INSERT.
-- This allows any user who has successfully signed up (and is thus 'authenticated')
-- to create a company record. This is the key fix for the sign-up flow.
CREATE POLICY "Authenticated users can create companies"
ON public.companies
FOR INSERT
TO authenticated
WITH CHECK (true);


-- Step 3: Re-create a secure policy for all other actions (SELECT, UPDATE, DELETE).
-- This ensures that once a company exists, only users who are members of that
-- company (as defined in their profile) can see, modify, or delete it.
CREATE POLICY "Users can manage their own company data"
ON public.companies
FOR ALL
USING (id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()))
WITH CHECK (id = (SELECT company_id FROM public.profiles WHERE id = auth.uid()));
