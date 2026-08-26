import { useEffect, useState } from 'react';
import { getSupplierLedger, type SupplierLedgerResponse } from '../../api/supplierledger';
import { listSuppliers, type Supplier } from '../../api/supplier';
import SupplierLedgerFilters from '../../components/supplier-ledger/ledger-filters';
import SupplierSummary from '../../components/supplier-ledger/supplier-summary';
import LedgerTable from '../../components/customer-ledger/ledgertable'; // reused as-is
import EmptyState from '../../components/supplier-ledger/emptystate';

interface SupplierOption {
  value: number;
  label: string;
}

export default function SupplierLedgerPage() {
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierOption | null>(null);
  const [ledger, setLedger] = useState<SupplierLedgerResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const response = await listSuppliers({ page: 1, limit: 1000 });
      const options = response.data.data.map((supplier: Supplier) => ({
        value: supplier.id,
        label: supplier.name,
      }));
      setSuppliers(options);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = async () => {
    if (!selectedSupplier) {
      alert('Please select a supplier');
      return;
    }
    try {
      setLoading(true);
      const response = await getSupplierLedger(selectedSupplier.value);
      setLedger(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedSupplier(null);
    setLedger(null);
  };

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="no-print rounded-xl bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-800">Supplier Ledger</h1>
          <p className="mt-1 text-gray-500">View supplier purchase history</p>
        </div>

        <div className="no-print">
          <SupplierLedgerFilters
            suppliers={suppliers}
            selectedSupplier={selectedSupplier}
            onSupplierChange={setSelectedSupplier}
            onSearch={handleSearch}
            onReset={handleReset}
            loading={loading}
          />
        </div>

        {ledger ? (
          <div className="print-area">
            <SupplierSummary ledger={ledger} />
            <LedgerTable invoices={ledger.invoices} />
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}