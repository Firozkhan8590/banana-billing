import type { LedgerInvoice } from "../../api/customerledger";


interface LedgerTableProps {
  invoices: LedgerInvoice[];
}

const formatCurrency = (amount: number | string) => {
  const numericAmount = Number(amount);
  return `₹${(Number.isNaN(numericAmount) ? 0 : numericAmount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function LedgerTable({
  invoices,
}: LedgerTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">

      <div className="px-6 py-4 border-b">
        <h2 className="text-xl font-semibold text-gray-800">
          Invoice History
        </h2>
      </div>

      <div className="overflow-x-auto">

        <table className="min-w-full">

          <thead className="bg-green-600 text-white">

            <tr>

              <th className="px-6 py-3 text-left text-sm font-semibold">
                #
              </th>

              <th className="px-6 py-3 text-left text-sm font-semibold">
                Invoice No
              </th>

              <th className="px-6 py-3 text-left text-sm font-semibold">
                Date
              </th>

              <th className="px-6 py-3 text-right text-sm font-semibold">
                Total Amount
              </th>

              <th className="px-6 py-3 text-right text-sm font-semibold">
                Paid
              </th>

              <th className="px-6 py-3 text-right text-sm font-semibold">
                Pending
              </th>

              <th className="px-6 py-3 text-right text-sm font-semibold">
                Outstanding Payment
              </th>

              <th className="px-6 py-3 text-center text-sm font-semibold">
                Payment
              </th>

            </tr>

          </thead>

          <tbody>

            {invoices.length === 0 ? (

              <tr>

                <td
                  colSpan={7}
                  className="py-10 text-center text-gray-500"
                >
                  No invoice history found.
                </td>

              </tr>

            ) : (

              invoices.map((invoice, index) => (

                <tr
                  key={invoice.id}
                  className="border-b hover:bg-gray-50"
                >

                  <td className="px-6 py-4">
                    {index + 1}
                  </td>

                  <td className="px-6 py-4 font-medium text-green-700">
                    {invoice.invoiceNo}
                  </td>

                  <td className="px-6 py-4">
                    {formatDate(invoice.invoiceDate)}
                  </td>

                  <td className="px-6 py-4 text-right font-semibold">
                    {formatCurrency(invoice.totalAmount)}
                  </td>

                  <td className="px-6 py-4 text-right text-green-600 font-semibold">
                    {formatCurrency(invoice.paidAmount)}
                  </td>

                  <td className="px-6 py-4 text-right text-red-600 font-semibold">
                    {formatCurrency(invoice.pendingAmount)}
                  </td>

                  <td className="px-6 py-4 text-right text-red-600 font-semibold">
                     {formatCurrency(invoice.outstandingPayment)}
                  </td>

                  <td className="px-6 py-4 text-center">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        invoice.paymentMethod === "Cash"
                          ? "bg-green-100 text-green-700"
                          : invoice.paymentMethod === "UPI"
                          ? "bg-blue-100 text-blue-700"
                          : invoice.paymentMethod === "Bank"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {invoice.paymentMethod || "-"}
                    </span>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}