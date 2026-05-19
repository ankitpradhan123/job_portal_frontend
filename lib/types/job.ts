import type { Company } from './company';

export type LocationType = 'remote' | 'onsite' | 'hybrid';
export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
export type ApplicationStatus = 'interested' | 'applied' | 'interviewing' | 'offered' | 'rejected';

export interface JobListItem {
  id: string;
  title: string;
  company: Company;
  location: string;
  location_type: LocationType;
  employment_type: EmploymentType;
  experience_level: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  posted_at: string;
}

export interface JobDetail extends JobListItem {
  description: string;
  source_url?: string;
  source_platform?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface JobApplication {
  id: number;
  job: JobListItem;
  status: ApplicationStatus;
  applied_at: string;
  notes: string;
}

export interface SavedJob {
  id: number;
  job: JobListItem;
  created_at: string;
}

export interface JobSuggestion {
  title: string;
  count: number;
}

export interface JobFilters {
  q?: string;
  location_type?: LocationType;
  employment_type?: EmploymentType;
  experience_level?: ExperienceLevel;
  salary_min?: number;
  salary_max?: number;
  posted_within?: 1 | 3 | 7 | 30;
  sort?: 'newest' | 'salary_desc';
  page?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
