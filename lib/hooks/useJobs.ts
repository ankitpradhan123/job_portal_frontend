import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';
import type { JobFilters, PaginatedResponse } from '@/lib/types/job';

function toPaginated<T>(d: PaginatedResponse<T> | T[]): { results: T[]; count: number } {
  if (Array.isArray(d)) return { results: d, count: d.length };
  return { results: d.results ?? [], count: d.count ?? 0 };
}

function toList<T>(d: PaginatedResponse<T> | T[]): T[] {
  return Array.isArray(d) ? d : (d.results ?? []);
}

export function useJobs(filters?: Omit<JobFilters, 'q'>) {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => jobsApi.list(filters).then((r) => toPaginated(r.data)),
  });
}

export function useJobSearch(filters?: JobFilters) {
  return useQuery({
    queryKey: ['jobs', 'search', filters],
    queryFn: () =>
      filters?.q
        ? jobsApi.search(filters).then((r) => toPaginated(r.data))
        : jobsApi.list(filters).then((r) => toPaginated(r.data)),
  });
}

export function useTrendingJobs(limit = 10) {
  return useQuery({
    queryKey: ['jobs', 'trending'],
    queryFn: () => jobsApi.trending(limit).then((r) => toList(r.data)),
    staleTime: 5 * 60 * 1000,
  });
}

export function useJobSuggestions(q: string) {
  return useQuery({
    queryKey: ['jobs', 'suggest', q],
    queryFn: () => jobsApi.suggest(q).then((r) => r.data),
    enabled: q.length > 0,
    staleTime: 30 * 1000,
  });
}
