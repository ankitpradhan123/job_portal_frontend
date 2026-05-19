export interface UserProfile {
  id: number;
  headline?: string;
  bio?: string;
  location?: string;
  experience_years?: number;
  current_company?: string;
  linkedin_url?: string;
  preferred_locations: string[];
  preferred_roles: string[];
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  profile: UserProfile;
}

export interface UserPreferences {
  email_alerts_enabled: boolean;
  alert_frequency: 'daily' | 'weekly';
  preferred_job_types: string[];
  min_salary?: number;
  dark_mode: boolean;
}
