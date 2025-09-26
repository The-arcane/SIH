import { ActionItems } from '@/components/dashboard/ActionItems';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import { StatCard } from '@/components/dashboard/StatCard';
import { FileText, AlertTriangle, CheckCircle, Archive } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Documents" value="1,254" icon={FileText} />
        <StatCard title="Pending Review" value="12" icon={AlertTriangle} variant="warning" />
        <StatCard title="Approved" value="890" icon={CheckCircle} variant="success" />
        <StatCard title="Archived" value="352" icon={Archive} variant="muted" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <RecentDocuments />
        </div>
        <div>
            <ActionItems />
        </div>
      </div>
    </div>
  );
}
