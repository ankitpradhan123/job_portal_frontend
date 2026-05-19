import { useQuery } from '@tanstack/react-query';
import { companiesApi } from '@/lib/api/companies';
import type { PaginatedResponse } from '@/lib/types/job';

function toPaginated<T>(d: PaginatedResponse<T> | T[]): { results: T[]; count: number } {
  if (Array.isArray(d)) return { results: d, count: d.length };
  return { results: d.results ?? [], count: d.count ?? 0 };
}

export function useCompanies(params?: { q?: string; page?: number }) {
  return useQuery({
    queryKey: ['companies', params],
    queryFn: () => companiesApi.list(params).then((r) => toPaginated(r.data)),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: ['companies', id],
    queryFn: () => companiesApi.detail(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCompanyJobs(id: string, page = 1) {
  return useQuery({
    queryKey: ['companies', id, 'jobs', page],
    queryFn: () => companiesApi.jobs(id, { page }).then((r) => toPaginated(r.data)),
    enabled: !!id,
  });
}
