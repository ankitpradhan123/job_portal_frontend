export interface Company {
  id: string;
  name: string;
  domain?: string;
  logo_url?: string;
  description?: string;
  industry: string;
  size: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  headquarters: string;
}
