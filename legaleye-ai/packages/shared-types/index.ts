export interface UserProfile {
  id: string;
  email: string;
  name: string;
}

export interface ContractSummary {
  id: string;
  title: string;
  status: 'draft' | 'active' | 'archived';
}
