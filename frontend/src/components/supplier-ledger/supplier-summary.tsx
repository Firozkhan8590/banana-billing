import type { SupplierLedgerResponse } from '../../api/supplierledger';

interface Props {
  ledger: SupplierLedgerResponse;
}

const formatCurrency = (amount: number) =>
  `₹${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SupplierSummary({ ledger }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-gray-800">Supplier Details</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <p className="text-sm text-gray-500">Supplier Name</p>
            <p className="mt-1 font-semibold text-gray-800">{ledger.supplier.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Phone Number</p>
            <p className="mt-1 font-semibold text-gray-800">{ledger.supplier.phoneNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="mt-1 font-semibold text-gray-800">{ledger.supplier.email || '-'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
        <div className="rounded-xl border-l-4 border-green-600 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Billed</p>
          <h3 className="mt-2 text-3xl font-bold text-green-600">{formatCurrency(ledger.totalBilled)}</h3>
        </div>
        <div className="rounded-xl border-l-4 border-blue-600 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Paid</p>
          <h3 className="mt-2 text-3xl font-bold text-blue-600">{formatCurrency(ledger.totalPaid)}</h3>
        </div>
        <div className="rounded-xl border-l-4 border-red-600 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Pending Due</p>
          <h3 className="mt-2 text-3xl font-bold text-red-600">{formatCurrency(ledger.totalDue)}</h3>
        </div>
        <div className="rounded-xl border-l-4 border-orange-500 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Outstanding Balance</p>

          <h3 className="mt-2 text-3xl font-bold text-orange-500">
            {formatCurrency(Number(ledger.outstandingBalance ?? 0))}
          </h3>
        </div>
      </div>
    </div>
  );
}