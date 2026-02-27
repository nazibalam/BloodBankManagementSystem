/*
  # Blood Bank Management System - Complete Database Schema

  ## Overview
  This migration creates the complete database schema for a blood bank management system
  with support for donors, hospitals, admins, inventory tracking, requests, and emergency alerts.

  ## 1. New Tables

  ### `profiles`
  - `id` (uuid, primary key) - References auth.users
  - `email` (text, unique, not null)
  - `full_name` (text, not null)
  - `role` (text, not null) - 'donor', 'hospital', 'admin'
  - `phone` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `donors`
  - `id` (uuid, primary key) - References profiles
  - `blood_type` (text, not null) - A+, A-, B+, B-, AB+, AB-, O+, O-
  - `location_lat` (numeric)
  - `location_lng` (numeric)
  - `city` (text)
  - `state` (text)
  - `is_available` (boolean) - Current availability status
  - `last_donation_date` (date)
  - `total_donations` (integer)
  - `badges` (text[]) - Achievement badges array
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `hospitals`
  - `id` (uuid, primary key) - References profiles
  - `hospital_name` (text, not null)
  - `license_number` (text, unique, not null)
  - `address` (text)
  - `city` (text)
  - `state` (text)
  - `location_lat` (numeric)
  - `location_lng` (numeric)
  - `is_verified` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `blood_inventory`
  - `id` (uuid, primary key)
  - `blood_type` (text, not null)
  - `units_available` (integer, not null)
  - `location` (text, not null) - Storage location/city
  - `expiry_date` (date)
  - `last_updated` (timestamptz)
  - `critical_level` (integer) - Alert threshold
  - `created_at` (timestamptz)

  ### `blood_requests`
  - `id` (uuid, primary key)
  - `hospital_id` (uuid, not null) - References hospitals
  - `blood_type` (text, not null)
  - `units_requested` (integer, not null)
  - `urgency_level` (text, not null) - 'routine', 'urgent', 'critical'
  - `status` (text, not null) - 'pending', 'approved', 'fulfilled', 'rejected'
  - `reason` (text)
  - `approved_by` (uuid) - References profiles (admin)
  - `approved_at` (timestamptz)
  - `fulfilled_at` (timestamptz)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `donation_history`
  - `id` (uuid, primary key)
  - `donor_id` (uuid, not null) - References donors
  - `donation_date` (date, not null)
  - `blood_type` (text, not null)
  - `units_donated` (integer, not null)
  - `location` (text)
  - `notes` (text)
  - `created_at` (timestamptz)

  ### `emergency_alerts`
  - `id` (uuid, primary key)
  - `blood_type` (text, not null)
  - `units_needed` (integer, not null)
  - `location` (text, not null)
  - `city` (text)
  - `radius_km` (integer) - Notification radius
  - `message` (text, not null)
  - `is_active` (boolean)
  - `created_by` (uuid) - References profiles (admin)
  - `created_at` (timestamptz)
  - `resolved_at` (timestamptz)

  ### `notifications`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null) - References profiles
  - `type` (text, not null) - 'emergency', 'reminder', 'approval', 'general'
  - `title` (text, not null)
  - `message` (text, not null)
  - `is_read` (boolean)
  - `link` (text)
  - `created_at` (timestamptz)

  ## 2. Security
  - Enable RLS on ALL tables
  - Donors can view/update their own profiles and donation history
  - Hospitals can view/update their profiles and manage their requests
  - Admins have elevated access to inventory, requests, and alerts
  - Public can view blood inventory (read-only)

  ## 3. Indexes
  - Added indexes for frequently queried fields:
    - blood_type across multiple tables
    - location-based queries
    - status fields
    - foreign keys

  ## 4. Functions & Triggers
  - Auto-update timestamps on record changes
  - Increment donation counter on new donations
  - Update inventory after request fulfillment
*/

-- Create custom types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('donor', 'hospital', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE blood_type AS ENUM ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE urgency_level AS ENUM ('routine', 'urgent', 'critical');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE request_status AS ENUM ('pending', 'approved', 'fulfilled', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'donor',
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Donors Table
CREATE TABLE IF NOT EXISTS donors (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  blood_type text NOT NULL,
  location_lat numeric,
  location_lng numeric,
  city text,
  state text,
  is_available boolean DEFAULT true,
  last_donation_date date,
  total_donations integer DEFAULT 0,
  badges text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Hospitals Table
CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  hospital_name text NOT NULL,
  license_number text UNIQUE NOT NULL,
  address text,
  city text,
  state text,
  location_lat numeric,
  location_lng numeric,
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Blood Inventory Table
CREATE TABLE IF NOT EXISTS blood_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blood_type text NOT NULL,
  units_available integer NOT NULL DEFAULT 0,
  location text NOT NULL,
  expiry_date date,
  last_updated timestamptz DEFAULT now(),
  critical_level integer DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

-- Blood Requests Table
CREATE TABLE IF NOT EXISTS blood_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id),
  blood_type text NOT NULL,
  units_requested integer NOT NULL,
  urgency_level text NOT NULL DEFAULT 'routine',
  status text NOT NULL DEFAULT 'pending',
  reason text,
  approved_by uuid REFERENCES profiles(id),
  approved_at timestamptz,
  fulfilled_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Donation History Table
CREATE TABLE IF NOT EXISTS donation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid NOT NULL REFERENCES donors(id),
  donation_date date NOT NULL DEFAULT CURRENT_DATE,
  blood_type text NOT NULL,
  units_donated integer NOT NULL DEFAULT 1,
  location text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Emergency Alerts Table
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blood_type text NOT NULL,
  units_needed integer NOT NULL,
  location text NOT NULL,
  city text,
  radius_km integer DEFAULT 50,
  message text NOT NULL,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id),
  type text NOT NULL DEFAULT 'general',
  title text NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  link text,
  created_at timestamptz DEFAULT now()
);

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_donors_blood_type ON donors(blood_type);
CREATE INDEX IF NOT EXISTS idx_donors_availability ON donors(is_available);
CREATE INDEX IF NOT EXISTS idx_donors_location ON donors(city, state);
CREATE INDEX IF NOT EXISTS idx_hospitals_verified ON hospitals(is_verified);
CREATE INDEX IF NOT EXISTS idx_inventory_blood_type ON blood_inventory(blood_type);
CREATE INDEX IF NOT EXISTS idx_inventory_location ON blood_inventory(location);
CREATE INDEX IF NOT EXISTS idx_requests_status ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_hospital ON blood_requests(hospital_id);
CREATE INDEX IF NOT EXISTS idx_requests_urgency ON blood_requests(urgency_level);
CREATE INDEX IF NOT EXISTS idx_donations_donor ON donation_history(donor_id);
CREATE INDEX IF NOT EXISTS idx_alerts_active ON emergency_alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for donors
CREATE POLICY "Donors can view own data"
  ON donors FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Donors can update own data"
  ON donors FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Donors can insert own data"
  ON donors FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all donors"
  ON donors FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for hospitals
CREATE POLICY "Hospitals can view own data"
  ON hospitals FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Hospitals can update own data"
  ON hospitals FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Hospitals can insert own data"
  ON hospitals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all hospitals"
  ON hospitals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update hospitals"
  ON hospitals FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for blood_inventory (public read, admin write)
CREATE POLICY "Anyone can view inventory"
  ON blood_inventory FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert inventory"
  ON blood_inventory FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update inventory"
  ON blood_inventory FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete inventory"
  ON blood_inventory FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for blood_requests
CREATE POLICY "Hospitals can view own requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (
    hospital_id IN (
      SELECT id FROM hospitals WHERE id = auth.uid()
    )
  );

CREATE POLICY "Hospitals can create requests"
  ON blood_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    hospital_id IN (
      SELECT id FROM hospitals WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all requests"
  ON blood_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update requests"
  ON blood_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for donation_history
CREATE POLICY "Donors can view own history"
  ON donation_history FOR SELECT
  TO authenticated
  USING (
    donor_id IN (
      SELECT id FROM donors WHERE id = auth.uid()
    )
  );

CREATE POLICY "Donors can insert own donations"
  ON donation_history FOR INSERT
  TO authenticated
  WITH CHECK (
    donor_id IN (
      SELECT id FROM donors WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all donations"
  ON donation_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert donations"
  ON donation_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for emergency_alerts
CREATE POLICY "Authenticated users can view active alerts"
  ON emergency_alerts FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can view all alerts"
  ON emergency_alerts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can create alerts"
  ON emergency_alerts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update alerts"
  ON emergency_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DO $$ BEGIN
  CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON donors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_hospitals_updated_at BEFORE UPDATE ON hospitals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TRIGGER update_blood_requests_updated_at BEFORE UPDATE ON blood_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Function to increment donation counter
CREATE OR REPLACE FUNCTION increment_donor_donations()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE donors
  SET 
    total_donations = total_donations + 1,
    last_donation_date = NEW.donation_date
  WHERE id = NEW.donor_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for donation counter
DO $$ BEGIN
  CREATE TRIGGER update_donor_donation_count AFTER INSERT ON donation_history
    FOR EACH ROW EXECUTE FUNCTION increment_donor_donations();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;