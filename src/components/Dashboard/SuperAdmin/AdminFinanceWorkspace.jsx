import { useState, lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DollarSign, ArrowDownToLine, CreditCard } from 'lucide-react';
import SEO from '@/components/shared/SEO';
import { PageHeader, Tabs, TabsList, TabsTrigger } from "@/components/ui";

const DashPayments = lazy(() => import('../DashPayments'));
const AdminWithdrawals = lazy(() => import('@/pages/AdminWithdrawals'));
const SubscriptionManagement = lazy(() => import('./SubscriptionManagement'));

const TabSkeleton = () => (
  <div className="space-y-4 animate-pulse pt-4">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 rounded-xl bg-muted/40 border border-border/50" />
      ))}
    </div>
    <div className="h-80 rounded-xl bg-muted/30 border border-border/50" />
  </div>
);

/**
 * Super Admin Finance Workspace
 * Unified financial hub managing incoming student payments, tutor withdrawal requests, and organization subscriptions.
 */
const AdminFinanceWorkspace = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "payments";
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const tabs = [
    {
      id: 'payments',
      label: 'Incoming Payments & Escrow',
      icon: DollarSign,
    },
    {
      id: 'withdrawals',
      label: 'Tutor Payouts & Withdrawals',
      icon: ArrowDownToLine,
    },
    {
      id: 'subscriptions',
      label: 'Organization Subscriptions',
      icon: CreditCard,
    }
  ];

  return (
    <div className="space-y-6">
      <SEO
        title="Financial Workspace — Super Admin | eTuitionHub"
        description="Unified financial management hub for incoming payments, escrow holds, tutor withdrawals, and SaaS subscriptions."
      />

      <PageHeader
        title="Financial Workspace"
        subtitle="Reconcile platform transactions, approve disbursements, and monitor subscription billing."
        breadcrumbs={[
          { label: 'Super Admin', href: '/super-admin' },
          { label: 'Finance' },
        ]}
      />

      {/* Segmented Tab Navigation */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="w-full sm:w-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id}>
                <Icon className="size-4 mr-1.5" />
                <span>{tab.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Tab Panels */}
      <div className="pt-2">
        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'payments' && <DashPayments />}
          {activeTab === 'withdrawals' && <AdminWithdrawals />}
          {activeTab === 'subscriptions' && <SubscriptionManagement />}
        </Suspense>
      </div>
    </div>
  );
};

export default AdminFinanceWorkspace;
