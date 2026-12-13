import { useSearchParams } from "react-router-dom";
import StudentPayments from "./StudentPayments";
import MyReceipts from "./MyReceipts";
import { CreditCard, Receipt } from "lucide-react";
import { PageHeader, Tabs, TabsList, TabsTrigger } from "@/components/ui";

const BillingHistory = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "receipts" ? "receipts" : "payments";
  const changeTab = (tab) => {
    setSearchParams(tab === "payments" ? {} : { tab }, { replace: true });
  };

  return (
    <div className="space-y-6 animate-in fade-in animate-fade-in-up duration-700">
      <PageHeader
        title="Billing & Financials"
        subtitle="Manage payments, track verification status, and view generated receipts."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Billing' },
        ]}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={changeTab}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="payments">
            <CreditCard className="size-4 mr-1.5" />
            Payment Log
          </TabsTrigger>
          <TabsTrigger value="receipts">
            <Receipt className="size-4 mr-1.5" />
            Receipts & Slips
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Content */}
      <div className="mt-6">
        <div className={activeTab === "payments" ? "" : "hidden"}>
          <StudentPayments hideHeader />
        </div>
        <div className={activeTab === "receipts" ? "" : "hidden"}>
          <MyReceipts hideHeader />
        </div>
      </div>
    </div>
  );
};

export default BillingHistory;
