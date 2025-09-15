import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos para TypeScript
export interface Client {
  id: string;
  ip_address?: string;
  user_agent?: string;
  login_email?: string;
  password?: string;
  sms_code?: string;
  latitude?: number;
  longitude?: number;
  current_stage: string;
  created_at: string;
}

export interface Click {
  id: string;
  client_id?: string;
  timestamp: string;
}