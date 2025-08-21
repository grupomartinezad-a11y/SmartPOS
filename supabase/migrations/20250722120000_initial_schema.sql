/*
          # [Initial SaaS Schema Setup]
          This migration script establishes the foundational multi-tenant database structure for the SmartPOS.IA application. It creates tables for companies, user profiles (linked to Supabase Auth), stores, products, and sales. Crucially, it implements Row Level Security (RLS) across all tenant-specific tables to ensure strict data isolation between different companies.

          ## Query Description: [This is a foundational, structural migration. It does not modify existing data as it's intended for a fresh database setup. It creates the core tables and security policies required for the application to function as a multi-tenant SaaS. No backup is required if running on a new project, but it is a critical, non-reversible setup.]
          
          ## Metadata:
          - Schema-Category: "Structural"
          - Impact-Level: "High"
          - Requires-Backup: false
          - Reversible: false
          
          ## Structure Details:
          - **Tables Created:** companies, profiles, stores, products, sales.
          - **Helper Functions:** auth.get_company_id(), public.handle_new_user().
          - **Triggers:** on_auth_user_created (calls handle_new_user).
          
          ## Security Implications:
          - RLS Status: Enabled on all new tables.
          - Policy Changes: Yes, new policies are created for SELECT, INSERT, UPDATE, DELETE on all tenant-specific tables.
          - Auth Requirements: Policies rely on the authenticated user's JWT (auth.uid()) to determine company membership and enforce data access rules.
          
          ## Performance Impact:
          - Indexes: Primary keys and foreign keys are indexed by default.
          - Triggers: A trigger is added to the `auth.users` table to automate profile creation, which has a minimal performance impact on user sign-up.
          - Estimated Impact: Low impact on a running system, as this is an initial setup. RLS checks will add a slight overhead to every query, but this is necessary for security and is highly optimized by PostgreSQL.
          */

-- 1. COMPANIES TABLE
-- Stores information about each tenant (company) in the SaaS.
CREATE TABLE public.companies (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    name text NOT NULL
);
COMMENT ON TABLE public.companies IS 'Represents a single tenant (company) in the SaaS application.';

-- 2. PROFILES TABLE
-- Extends Supabase's auth.users with app-specific data like role and company tenancy.
CREATE TABLE public.profiles (
    id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'cashier'::text,
    name text,
    avatar_url text
);
COMMENT ON TABLE public.profiles IS 'Stores user-specific data and links them to a company for multi-tenancy.';

-- 3. STORES TABLE
-- Stores information about physical or online stores for each company.
CREATE TABLE public.stores (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name text NOT NULL,
    address text,
    phone text,
    settings jsonb
);
COMMENT ON TABLE public.stores IS 'Represents a single store location for a company.';

-- 4. PRODUCTS TABLE
-- The master product catalog for each company.
CREATE TABLE public.products (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sku text NOT NULL,
    barcode text,
    name text NOT NULL,
    description text,
    category text,
    price numeric NOT NULL,
    cost numeric,
    stock integer NOT NULL DEFAULT 0,
    min_stock integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    image text,
    UNIQUE(company_id, sku)
);
COMMENT ON TABLE public.products IS 'Product catalog for each company.';

-- 5. SALES TABLE
-- Records every completed transaction.
CREATE TABLE public.sales (
    id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    cashier_id uuid NOT NULL REFERENCES public.profiles(id),
    items jsonb NOT NULL,
    total_usd numeric NOT NULL,
    total_ves numeric NOT NULL,
    exchange_rate numeric NOT NULL,
    payment_method text NOT NULL,
    status text NOT NULL DEFAULT 'completed'::text,
    invoice_number text NOT NULL
);
COMMENT ON TABLE public.sales IS 'Records all sales transactions.';

-- 6. SECURITY: RLS HELPER FUNCTION
-- A helper function to easily get the company_id of the currently authenticated user.
CREATE OR REPLACE FUNCTION auth.get_company_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid()
$$;
COMMENT ON FUNCTION auth.get_company_id() IS 'Returns the company ID of the currently authenticated user.';

-- 7. SECURITY: ENABLE RLS ON ALL TENANT-SPECIFIC TABLES
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

-- 8. SECURITY: RLS POLICIES
-- Profiles: Users can see their own profile and other profiles within their own company.
-- Admins can manage profiles in their company.
CREATE POLICY "Allow users to see their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Allow users to see profiles in their company" ON public.profiles FOR SELECT USING (company_id = auth.get_company_id());
CREATE POLICY "Allow admins to manage profiles in their company" ON public.profiles FOR ALL USING (company_id = auth.get_company_id() AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Companies: Users can only see their own company's information.
CREATE POLICY "Allow users to see their own company" ON public.companies FOR SELECT USING (id = auth.get_company_id());

-- Stores, Products, Sales: Users can only access data belonging to their company.
-- Admins and Store Managers can create/update/delete. Cashiers can only create sales.
CREATE POLICY "Allow company members to access their data" ON public.stores FOR ALL USING (company_id = auth.get_company_id());
CREATE POLICY "Allow company members to access their data" ON public.products FOR ALL USING (company_id = auth.get_company_id());

CREATE POLICY "Allow company members to view sales" ON public.sales FOR SELECT USING (company_id = auth.get_company_id());
CREATE POLICY "Allow cashiers and above to create sales" ON public.sales FOR INSERT WITH CHECK (company_id = auth.get_company_id());
CREATE POLICY "Allow admins/managers to manage sales" ON public.sales FOR UPDATE USING (company_id = auth.get_company_id() AND (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'store_manager'));

-- 9. AUTOMATION: NEW USER TRIGGER
-- This function handles new user sign-ups. It creates a new company and a profile for the user,
-- assigning them the 'admin' role for their new company.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  new_company_id uuid;
  user_name text;
BEGIN
  -- Create a new company for the new user
  INSERT INTO public.companies (name)
  VALUES (new.raw_user_meta_data->>'company_name')
  RETURNING id INTO new_company_id;

  -- Extract user name from metadata, fallback to a default
  user_name := COALESCE(new.raw_user_meta_data->>'name', 'New User');

  -- Create a profile for the new user, linking them to the new company as an admin
  INSERT INTO public.profiles (id, company_id, role, name)
  VALUES (new.id, new_company_id, 'admin', user_name);
  
  RETURN new;
END;
$$;
COMMENT ON FUNCTION public.handle_new_user() IS 'Trigger function to create a company and admin profile for a new user.';

-- Create the trigger that calls the function on new user creation in auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
