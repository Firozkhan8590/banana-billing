import { useEffect, useState } from "react";
import {
  Users,
  Truck,
  Wallet,
  Clock3,
} from "lucide-react";

import {
  getDashboardSummary,
  type DashboardSummary,
} from "../api/dashboard";

import Header from "../components/header";
import SummaryCard from "../components/summarycard";
import QuickActions from "../components/quickactions";
import PendingCustomersTable from "../components/pendingcustomertable";

function formatCurrency(amount: number) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";

  return "Good Evening";
}

export default function Dashboard() {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    getDashboardSummary()
      .then((res) => {
        setSummary(res.data);
      })
      .catch(() => {
        setError("Unable to load dashboard.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-8">

      <Header
        title={`${getGreeting()} 👋`}
        subtitle="Welcome back! Here's today's business summary."
      />

      {loading && (
        <div className="rounded-xl bg-white p-8 text-center shadow">
          Loading dashboard...
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-100 p-4 text-red-700">
          {error}
        </div>
      )}

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

            <SummaryCard
              title="Customers"
              value={summary.totalCustomers}
              icon={<Users size={26} />}
              color="blue"
            />

            <SummaryCard
              title="Suppliers"
              value={summary.totalSuppliers}
              icon={<Truck size={26} />}
              color="purple"
            />

            <SummaryCard
              title="Today's Expense"
              value={formatCurrency(summary.todayExpense)}
              icon={<Wallet size={26} />}
              color="orange"
            />

            <SummaryCard
              title="Pending Amount"
              value={formatCurrency(summary.todayPendingAmount)}
              icon={<Clock3 size={26} />}
              color="red"
            />

          </div>

          <QuickActions />

          <PendingCustomersTable
            customers={summary.alerts.highPendingCustomers}
          />
        </>
      )}

    </div>
  );
}