export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'donor' | 'hospital' | 'admin';
export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type UrgencyLevel = 'routine' | 'urgent' | 'critical';
export type RequestStatus = 'pending' | 'approved' | 'fulfilled' | 'rejected';
export type NotificationType = 'emergency' | 'reminder' | 'approval' | 'general';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: UserRole;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: UserRole;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      donors: {
        Row: {
          id: string;
          blood_type: BloodType;
          location_lat: number | null;
          location_lng: number | null;
          city: string | null;
          state: string | null;
          is_available: boolean;
          last_donation_date: string | null;
          total_donations: number;
          badges: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          blood_type: BloodType;
          location_lat?: number | null;
          location_lng?: number | null;
          city?: string | null;
          state?: string | null;
          is_available?: boolean;
          last_donation_date?: string | null;
          total_donations?: number;
          badges?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          blood_type?: BloodType;
          location_lat?: number | null;
          location_lng?: number | null;
          city?: string | null;
          state?: string | null;
          is_available?: boolean;
          last_donation_date?: string | null;
          total_donations?: number;
          badges?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      hospitals: {
        Row: {
          id: string;
          hospital_name: string;
          license_number: string;
          address: string | null;
          city: string | null;
          state: string | null;
          location_lat: number | null;
          location_lng: number | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          hospital_name: string;
          license_number: string;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          location_lat?: number | null;
          location_lng?: number | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hospital_name?: string;
          license_number?: string;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          location_lat?: number | null;
          location_lng?: number | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      blood_inventory: {
        Row: {
          id: string;
          blood_type: BloodType;
          units_available: number;
          location: string;
          expiry_date: string | null;
          last_updated: string;
          critical_level: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          blood_type: BloodType;
          units_available?: number;
          location: string;
          expiry_date?: string | null;
          last_updated?: string;
          critical_level?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          blood_type?: BloodType;
          units_available?: number;
          location?: string;
          expiry_date?: string | null;
          last_updated?: string;
          critical_level?: number;
          created_at?: string;
        };
      };
      blood_requests: {
        Row: {
          id: string;
          hospital_id: string;
          blood_type: BloodType;
          units_requested: number;
          urgency_level: UrgencyLevel;
          status: RequestStatus;
          reason: string | null;
          approved_by: string | null;
          approved_at: string | null;
          fulfilled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hospital_id: string;
          blood_type: BloodType;
          units_requested: number;
          urgency_level?: UrgencyLevel;
          status?: RequestStatus;
          reason?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          fulfilled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hospital_id?: string;
          blood_type?: BloodType;
          units_requested?: number;
          urgency_level?: UrgencyLevel;
          status?: RequestStatus;
          reason?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          fulfilled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      donation_history: {
        Row: {
          id: string;
          donor_id: string;
          donation_date: string;
          blood_type: BloodType;
          units_donated: number;
          location: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          donor_id: string;
          donation_date?: string;
          blood_type: BloodType;
          units_donated?: number;
          location?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          donor_id?: string;
          donation_date?: string;
          blood_type?: BloodType;
          units_donated?: number;
          location?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      emergency_alerts: {
        Row: {
          id: string;
          blood_type: BloodType;
          units_needed: number;
          location: string;
          city: string | null;
          radius_km: number;
          message: string;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          blood_type: BloodType;
          units_needed: number;
          location: string;
          city?: string | null;
          radius_km?: number;
          message: string;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          id?: string;
          blood_type?: BloodType;
          units_needed?: number;
          location?: string;
          city?: string | null;
          radius_km?: number;
          message?: string;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          resolved_at?: string | null;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          message: string;
          is_read: boolean;
          link: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: NotificationType;
          title: string;
          message: string;
          is_read?: boolean;
          link?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: NotificationType;
          title?: string;
          message?: string;
          is_read?: boolean;
          link?: string | null;
          created_at?: string;
        };
      };
    };
  };
}
