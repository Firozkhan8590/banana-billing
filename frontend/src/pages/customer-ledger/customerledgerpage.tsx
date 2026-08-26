import { useEffect, useState } from "react";
import { getCustomerLedger, type CustomerLedgerResponse } from "../../api/customerledger";
import {  listCustomers, type Customer } from "../../api/customer";
import LedgerFilters from "../../components/customer-ledger/ledger-filters";
import CustomerSummary from "../../components/customer-ledger/customer-summary";
import LedgerTable from "../../components/customer-ledger/ledgertable";
import EmptyState from "../../components/customer-ledger/emptystate";


interface CustomerOption {
  value: number;
  label: string;
}

export default function CustomerLedgerPage() {
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerOption | null>(null);

  const [ledger, setLedger] =
    useState<CustomerLedgerResponse | null>(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await listCustomers({
        page: 1,
        limit: 1000,
      });

      const options = response.data.data.map((customer: Customer) => ({
        value: customer.id,
        label: customer.name,
      }));

      setCustomers(options);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = async () => {
    if (!selectedCustomer) {
      alert("Please select a customer");
      return;
    }

    try {
      setLoading(true);

      const response = await getCustomerLedger(
        selectedCustomer.value,
      );

      setLedger(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedCustomer(null);
    setLedger(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Add no-print to both of these blocks */}
        <div className="no-print bg-white rounded-xl shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-800">Customer Ledger</h1>
          <p className="text-gray-500 mt-1">View customer billing history</p>
        </div>

        <div className="no-print">
          <LedgerFilters
            customers={customers}
            selectedCustomer={selectedCustomer}
            onCustomerChange={setSelectedCustomer}
            onSearch={handleSearch}
            onReset={handleReset}
            loading={loading}
          />
        </div>

        {/* Wrap the actual printable content */}
        {ledger ? (
          <div className="print-area">
            <CustomerSummary ledger={ledger} />
            <LedgerTable invoices={ledger.invoices} />
          </div>
        ) : (
          <EmptyState />
        )}

      </div>
    </div>
  );
}