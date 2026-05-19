const COLOR_MAP: Record<string, string> = {
  remote:       'nv-tag-accent',
  hybrid:       'nv-tag-info',
  onsite:       '',
  full_time:    'nv-tag-info',
  part_time:    '',
  contract:     'nv-tag-warn',
  internship:   '',
  entry:        '',
  mid:          '',
  senior:       '',
  lead:         '',
  executive:    '',
  interested:   'nv-tag-warn',
  applied:      'nv-tag-info',
  interviewing: '',
  offered:      'nv-tag-success',
  rejected:     'nv-tag-danger',
};

const LABEL_MAP: Record<string, string> = {
  remote:       'Remote',
  hybrid:       'Hybrid',
  onsite:       'On-site',
  full_time:    'Full-time',
  part_time:    'Part-time',
  contract:     'Contract',
  internship:   'Internship',
  entry:        'Entry',
  mid:          'Mid',
  senior:       'Senior',
  lead:         'Lead',
  executive:    'Executive',
  interested:   'Interested',
  applied:      'Applied',
  interviewing: 'Interviewing',
  offered:      'Offered',
  rejected:     'Rejected',
};

interface StatusBadgeProps {
  value: string;
}

export function StatusBadge({ value }: StatusBadgeProps) {
  const colorClass = COLOR_MAP[value] ?? '';
  return (
    <span className={`nv-tag ${colorClass}`}>
      {LABEL_MAP[value] ?? value}
    </span>
  );
}
