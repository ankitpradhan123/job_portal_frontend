export function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return 'Not disclosed';

  const toL = (n: number): string => {
    const lakhs = n / 100000;
    if (lakhs >= 100) {
      const crore = lakhs / 100;
      return `${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(1)}Cr`;
    }
    return `${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  };

  if (min && max && min !== max) return `₹${toL(min)} – ₹${toL(max)}`;
  return `₹${toL((min || max)!)}`;
}
