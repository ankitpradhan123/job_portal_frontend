import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';

export function useJobDetail(id: string) {
  return useQuery({
    queryKey: ['jobs', id],
    queryFn: () => jobsApi.detail(id).then((r) => r.data),
    enabled: !!id,
  });
}
