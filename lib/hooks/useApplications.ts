import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';
import type { ApplicationStatus, JobApplication } from '@/lib/types/job';

function toList<T>(d: unknown): T[] {
  return Array.isArray(d) ? d : ((d as { results?: T[] })?.results ?? []);
}

export function useApplications() {
  return useQuery({
    queryKey: ['jobs', 'applications'],
    queryFn: () => jobsApi.applicationsList().then((r) => toList<JobApplication>(r.data)),
  });
}

export function useApplyToJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, status, notes }: { jobId: string; status: ApplicationStatus; notes?: string }) =>
      jobsApi.apply(jobId, status, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs', 'applications'] });
    },
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, status, notes }: { jobId: string; status?: ApplicationStatus; notes?: string }) =>
      jobsApi.updateApplication(jobId, { status, notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['jobs', 'applications'] });
    },
  });
}
