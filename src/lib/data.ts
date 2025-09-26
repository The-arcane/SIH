import type { Document, ComplianceItem, User } from './types';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@kmrl.co.in', role: 'Admin', avatarUrl: 'user-1', department: 'IT' },
  { id: '2', name: 'John Doe', email: 'john.doe@kmrl.co.in', role: 'Department Head', avatarUrl: 'user-2', department: 'HR' },
  { id: '3', name: 'Jane Smith', email: 'jane.smith@kmrl.co.in', role: 'Employee', avatarUrl: 'user-3', department: 'Legal' },
];

export const mockDocuments: Document[] = [
  {
    id: 'doc-1',
    name: 'Q3 Financial Report',
    department: 'Finance',
    status: 'Approved',
    uploadedAt: '2023-10-15T10:00:00Z',
    uploader: { name: 'Admin User', avatarUrl: 'user-1' },
    content: 'The Q3 financial report shows a 15% increase in revenue compared to Q2. Key drivers include strong sales in the new product line and reduced operational costs. The marketing department has requested an increased budget for Q4 to build on this momentum. The report also highlights a potential risk in supply chain disruptions due to recent geopolitical events. Action required: Finance team to prepare a risk mitigation plan. Legal team to review new vendor contracts.',
    summary: 'Q3 report indicates a 15% revenue increase, driven by new product sales and cost savings. A marketing budget increase is requested for Q4. A key risk identified is potential supply chain disruption.',
    actionableItems: ['Finance team to prepare a risk mitigation plan.', 'Legal team to review new vendor contracts.']
  },
  {
    id: 'doc-2',
    name: 'New Employee Onboarding Policy',
    department: 'HR',
    status: 'In Review',
    uploadedAt: '2023-10-12T14:30:00Z',
    uploader: { name: 'John Doe', avatarUrl: 'user-2' },
    content: 'This document outlines the revised onboarding policy for new hires. It includes a 30-60-90 day plan, a new mentorship program, and mandatory security training. The policy must be reviewed by the Legal department for compliance before it can be finalized and implemented. All department heads are required to provide feedback by October 25th.',
    summary: 'Revised employee onboarding policy including a 30-60-90 day plan, mentorship program, and security training. Awaiting legal review and feedback from department heads.',
    actionableItems: ['Legal department to review for compliance.', 'Department heads to provide feedback by Oct 25th.']
  },
  {
    id: 'doc-3',
    name: 'Safety Protocol Update - Site A',
    department: 'Safety',
    status: 'Pending',
    uploadedAt: '2023-10-18T09:00:00Z',
    uploader: { name: 'Jane Smith', avatarUrl: 'user-3' },
    content: 'Updated safety protocols for construction Site A. All personnel must complete the new safety training module by November 1st. The update includes new guidelines for handling heavy machinery and emergency evacuation procedures. A safety audit will be conducted on November 5th to ensure compliance.',
    summary: 'This document details the updated safety protocols for Site A, mandating new training by Nov 1st and an audit on Nov 5th.',
    actionableItems: ['All personnel to complete new safety training by Nov 1st.', 'Conduct safety audit on Nov 5th.']
  },
];

export const mockComplianceItems: ComplianceItem[] = [
  { id: 'comp-1', regulation: 'ISO 9001:2015', dueDate: '2023-12-31', status: 'Pending', owner: 'John Doe' },
  { id: 'comp-2', regulation: 'GDPR Article 30', dueDate: '2023-11-15', status: 'Compliant', owner: 'Jane Smith' },
  { id: 'comp-3', regulation: 'Local Fire Safety Code', dueDate: '2023-09-30', status: 'Overdue', owner: 'Admin User' },
];
