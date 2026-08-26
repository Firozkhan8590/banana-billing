import type { CustomerLedgerResponse } from "../../api/customerledger";


interface CustomerSummaryProps {
  ledger: CustomerLedgerResponse;
}

const formatCurrency = (amount: number) => {
  return `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function CustomerSummary({
  ledger,
}: CustomerSummaryProps) {
  return (
    <div className="space-y-6">

      {/* Customer Information */}

      <div className="bg-white rounded-xl shadow-sm p-6">

        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Customer Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div>
            <p className="text-sm text-gray-500">Customer Name</p>

            <p className="font-semibold text-gray-800 mt-1">
              {ledger.customer.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Phone Number</p>

            <p className="font-semibold text-gray-800 mt-1">
              {ledger.customer.phoneNumber}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email</p>

            <p className="font-semibold text-gray-800 mt-1">
              {ledger.customer.email || "-"}
            </p>
          </div>

        </div>

      </div>

      {/* Summary Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

        <div className="bg-white rounded-xl shadow-sm border-l-4 border-green-600 p-6">

          <p className="text-gray-500 text-sm">
            Total Billed
          </p>

          <h3 className="text-3xl font-bold text-green-600 mt-2">
            {formatCurrency(ledger.totalBilled)}
          </h3>

        </div>

        <div className="bg-white rounded-xl shadow-sm border-l-4 border-blue-600 p-6">

          <p className="text-gray-500 text-sm">
            Total Paid
          </p>

          <h3 className="text-3xl font-bold text-blue-600 mt-2">
            {formatCurrency(ledger.totalPaid)}
          </h3>

        </div>

        <div className="bg-white rounded-xl shadow-sm border-l-4 border-red-600 p-6">

          <p className="text-gray-500 text-sm">
            Pending Due
          </p>

          <h3 className="text-3xl font-bold text-red-600 mt-2">
            {formatCurrency(ledger.totalDue)}
          </h3>

        </div>

        <div className="bg-white rounded-xl shadow-sm border-l-4 border-orange-500 p-6">

          <p className="text-gray-500 text-sm">
            Outstanding Balance
          </p>

          <h3 className="text-3xl font-bold text-orange-500 mt-2">
            {formatCurrency(Number(ledger.outstandingBalance))}
          </h3>

        </div>

      </div>

    </div>
  );
}