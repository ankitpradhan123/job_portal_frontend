import client from './client';
import type { Company } from '@/lib/types/company';
import type { JobListItem, PaginatedResponse } from '@/lib/types/job';

export const companiesApi = {
  list: (params?: { q?: string; page?: number }) =>
    client.get<PaginatedResponse<Company>>('/api/companies/', { params }),

  detail: (id: string) =>
    client.get<Company>(`/api/companies/${id}/`),

  jobs: (id: string, params?: { page?: number }) =>
    client.get<PaginatedResponse<JobListItem>>(`/api/companies/${id}/jobs/`, { params }),
};
