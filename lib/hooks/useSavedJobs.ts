import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';

export function useSavedJobs() {
  return useQuery({
    queryKey: ['jobs', 'saved'],
    queryFn: () => jobsApi.savedList().then((r) => {
      const d = r.data as unknown;
      return Array.isArray(d) ? d : ((d as { results?: typeof d })?.results ?? []);
    }),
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
