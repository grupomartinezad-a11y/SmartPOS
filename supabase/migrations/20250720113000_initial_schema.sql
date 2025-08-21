/*
  # SmartPOS.IA Initial Schema

  This script sets up the initial database structure for a multi-tenant SaaS POS system.
  It includes tables for companies, user profiles, stores, products, and sales.
  Crucially, it establishes Row Level Security (RLS) to ensure data isolation between tenants.

  ## Metadata:
  - Schema-Category: "Structural"
  - Impact-Level: "High"
  - Requires-Backup: false (as it's the initial setup)
  - Reversible: false (dropping tables would lose data)
*/

-- Create companies table
CREATE TABLE companies (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create profiles table to store user data
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT,
    role TEXT NOT NULL DEFAULT 'cashier',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helper function to get the company_id for the currently authenticated user
CREATE OR REPLACE FUNCTION get_company_id()
RETURNS UUID AS $$
DECLARE
    company_uuid UUID;
BEGIN
    SELECT company_id INTO company_uuid FROM public.profiles WHERE id = auth.uid();
    RETURN company_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Create stores table
CREATE TABLE stores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    settings JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create products table
CREATE TABLE products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    sku TEXT NOT NULL,
    barcode TEXT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    price NUMERIC(10, 2) NOT NULL,
    cost NUMERIC(10, 2),
    stock INT NOT NULL DEFAULT 0,
    min_stock INT NOT NULL DEFAULT 0,
    image TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, sku)
);

-- Create sales table
CREATE TABLE sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    cashier_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    invoice_number TEXT NOT NULL,
    items JSONB NOT NULL,
    total_usd NUMERIC(10, 2) NOT NULL,
    total_ves NUMERIC(10, 2) NOT NULL,
    exchange_rate NUMERIC(10, 4) NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for Multi-Tenancy

-- Enable RLS on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Companies: Users can only see their own company
CREATE POLICY "Users can view their own company" ON companies
FOR SELECT USING (id = get_company_id());

-- Profiles: Users can see profiles within their own company
CREATE POLICY "Users can view profiles in their company" ON profiles
FOR SELECT USING (company_id = get_company_id());
CREATE POLICY "Users can update their own profile" ON profiles
FOR UPDATE USING (id = auth.uid());

-- Stores: Users can manage stores within their own company
CREATE POLICY "Users can manage stores in their company" ON stores
FOR ALL USING (company_id = get_company_id());

-- Products: Users can manage products within their own company
CREATE POLICY "Users can manage products in their company" ON products
FOR ALL USING (company_id = get_company_id());

-- Sales: Users can manage sales within their own company
CREATE POLICY "Users can manage sales in their company" ON sales
FOR ALL USING (company_id = get_company_id());
