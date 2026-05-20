import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';
import type { SavedJob } from '@/lib/types/job';

function toList<T>(d: unknown): T[] {
  return Array.isArray(d) ? d : ((d as { results?: T[] })?.results ?? []);
}

export function useSavedJobs() {
  return useQuery({
    queryKey: ['jobs', 'saved'],
    queryFn: () => jobsApi.savedList().then((r) => toList<SavedJob>(r.data)),
  });
}

export function useSavedJobIds() {
  const { data } = useSavedJobs();
  return data?.map((s) => s.job.id) ?? [];
}

export function useSaveJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => jobsApi.save(jobId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs', 'saved'] });
    },
  });
}

export function useUnsaveJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => jobsApi.unsave(jobId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs', 'saved'] });
    },
  });
}
