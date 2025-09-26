export type Document = {
  id: string;
  name: string;
  department: 'HR' | 'Legal' | 'Safety' | 'IT' | 'Finance' | 'Operations' | 'Marketing' | 'Sales' | 'Other';
  status: 'Pending' | 'In Review' | 'Approved' | 'Archived';
  uploadedAt: string;
  uploader: {
    name: string;
    avatarUrl: string;
  };
  content: string;
  summary?: string;
  actionableItems?: string[];
};

export type ComplianceItem = {
  id: string;
  regulation: string;
  dueDate: string;
  status: 'Compliant' | 'Pending' | 'Overdue';
  owner: string;
};

export type User = {
  id: string;
  name:string;
  email: string;
  role: 'Admin' | 'Department Head' | 'Employee' | 'Guest';
  avatarUrl: string;
  department?: Document['department'];
};
