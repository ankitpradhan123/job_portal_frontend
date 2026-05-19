import client from './client';
import type { JobListItem, JobDetail, JobApplication, SavedJob, JobSuggestion, JobFilters, PaginatedResponse, ApplicationStatus } from '@/lib/types/job';

export const jobsApi = {
  list: (filters?: Omit<JobFilters, 'q'>) =>
    client.get<PaginatedResponse<JobListItem>>('/api/jobs/', { params: filters }),

  search: (filters?: JobFilters) =>
    client.get<PaginatedResponse<JobListItem>>('/api/jobs/search/', { params: filters }),

  suggest: (q: string, limit = 10) =>
    client.get<JobSuggestion[]>('/api/jobs/suggest/', { params: { q, limit } }),

  trending: (limit = 10) =>
    client.get<JobListItem[]>('/api/jobs/trending/', { params: { limit } }),

  detail: (id: string) =>
    client.get<JobDetail>(`/api/jobs/${id}/`),

  save: (id: string) =>
    client.post<SavedJob>(`/api/jobs/${id}/save/`),

  unsave: (id: string) =>
    client.delete(`/api/jobs/${id}/save/`),

  savedList: () =>
    client.get<SavedJob[]>('/api/jobs/saved/'),

  apply: (id: string, status: ApplicationStatus, notes = '') =>
    client.post<JobApplication>(`/api/jobs/${id}/apply/`, { status, notes }),

  updateApplication: (id: string, data: { status?: ApplicationStatus; notes?: string }) =>
    client.patch<JobApplication>(`/api/jobs/${id}/apply/`, data),

  applicationsList: () =>
    client.get<JobApplication[]>('/api/jobs/applications/'),
};
