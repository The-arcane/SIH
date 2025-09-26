import { ActionItems } from '@/components/dashboard/ActionItems';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import { StatCard } from '@/components/dashboard/StatCard';
import { getDashboardStats, getDocuments } from '@/lib/data';
import { FileText, AlertTriangle, CheckCircle, Archive } from 'lucide-react';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { DepartmentChart } from '@/components/dashboard/DepartmentChart';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const recentDocuments = await getDocuments(5);
  const documentsWithActions = recentDocuments.filter(d => d.actionable_items && d.actionable_items.length > 0);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Suspense fallback={<Skeleton className="h-32" />}>
            <StatCard title="Total Documents" value={stats.totalDocuments.toString()} icon={FileText} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-32" />}>
            <StatCard title="Pending Review" value={stats.pendingReview.toString()} icon={AlertTriangle} variant="warning" />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-32" />}>
            <StatCard title="Approved" value={stats.approved.toString()} icon={CheckCircle} variant="success" />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-32" />}>
            <StatCard title="Archived" value={stats.archived.toString()} icon={Archive} variant="muted" />
        </Suspense>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
            <Suspense fallback={<Skeleton className="h-96" />}>
                <RecentDocuments documents={recentDocuments} />
            </Suspense>
        </div>
        <div className="lg:col-span-2">
           <Suspense fallback={<Skeleton className="h-96" />}>
             <Card>
                <CardHeader>
                    <CardTitle>Documents by Department</CardTitle>
                    <CardDescription>Distribution of documents across all departments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DepartmentChart data={stats.departmentCounts} />
                </CardContent>
            </Card>
           </Suspense>
        </div>
      </div>
       <div className="grid grid-cols-1 gap-8">
         <div>
            <Suspense fallback={<Skeleton className="h-96" />}>
                <ActionItems documents={documentsWithActions} />
            </Suspense>
        </div>
       </div>
    </div>
  );
}
