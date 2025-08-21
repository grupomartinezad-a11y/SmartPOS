-- This migration fixes the user sign-up flow by using a trigger.
-- It creates a company and profile automatically when a new user signs up.

-- 1. Create the function to handle new user creation
-- SECURITY DEFINER allows this function to run with the permissions of the user who defined it (the postgres superuser),
-- bypassing the RLS of the user who is signing up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  company_id uuid;
  user_name text;
  company_name text;
begin
  -- Get metadata from the new user record
  -- Note the use of ->> to get the value as text
  user_name := new.raw_user_meta_data->>'name';
  company_name := new.raw_user_meta_data->>'company_name';

  -- Create a new company
  insert into public.companies (name)
  values (company_name)
  returning id into company_id;

  -- Create a new profile for the user, linking them to the new company
  insert into public.profiles (id, company_id, name, role)
  values (new.id, company_id, user_name, 'admin');
  
  return new;
end;
$$;

-- 2. Create the trigger to call the function after a new user is created in auth.users
-- Drop the trigger if it exists to ensure we can re-run this script
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
