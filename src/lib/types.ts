export type Document = {
  id: string;
  name: string;
  department: 'HR' | 'Legal' | 'Safety' | 'IT' | 'Finance' | 'Operations' | 'Marketing' | 'Sales' | 'Other';
  status: 'Pending' | 'In Review' | 'Approved' | 'Archived';
  uploaded_at: string;
  uploader: {
    name: string;
    avatarUrl: string;
  };
  content: string;
  summary?: string;
  actionable_items?: string[];
};

export type ComplianceItem = {
  id: string;
  regulation: string;
  due_date: string;
  status: 'Compliant' | 'Pending' | 'Overdue';
  owner: string;
};

export type User = {
  id: string;
  name:string;
  email: string;
  role: 'Admin' | 'Department Head' | 'Employee' | 'Guest';
  avatar_url: string;
  department?: Document['department'];
};
