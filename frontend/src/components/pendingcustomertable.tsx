interface Customer {
  customerId: number;
  customerName: string;
  outstandingBalance: number;
  lastInvoiceDate: string;
  severity: "high" | "medium" | "low";
}

interface Props {
  customers: Customer[];
}

const severityStyles = {
  high: {
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
  medium: {
    badge: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
  low: {
    badge: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
};

function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PendingCustomersTable({
  customers,
}: Props) {
  return (
    <div className="mt-8 rounded-xl border border-gray-200 bg-white shadow-sm">

      <div className="flex items-center justify-between border-b px-6 py-4">

        <div>

          <h2 className="text-lg font-bold text-gray-800">
            outstanding customers
          </h2>

          <p className="text-sm text-gray-500">
            Customers with outstanding payments
          </p>

        </div>

      </div>

      {customers.length === 0 ? (
        <div className="py-10 text-center">

          <h3 className="text-lg font-semibold text-gray-700">
            🎉 No Pending Customers
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            All customer payments are cleared.
          </p>

        </div>
      ) : (
        <table className="w-full">

          <thead className="bg-gray-50">

            <tr>

              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                Customer
              </th>

                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                Last Invoice
                </th>

              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                Outstanding Balance
              </th>

              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-600">
                Severity
              </th>

            </tr>

          </thead>

          <tbody>

            {customers.map((customer) => {
              const style = severityStyles[customer.severity];

              return (
                <tr
                  key={customer.customerId}
                  className="border-t hover:bg-gray-50 transition"
                >

                  <td className="px-6 py-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
                        {customer.customerName.charAt(0)}
                      </div>

                      <div>

                        <p className="font-semibold text-gray-800">
                          {customer.customerName}
                        </p>

                        <p className="text-sm text-gray-500">
                          Customer
                        </p>

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4 text-center text-gray-600">
                    {formatDate(customer.lastInvoiceDate)}
                  </td>

                  <td className="px-6 py-4 text-right font-semibold text-gray-800">
                    {formatCurrency(customer.outstandingBalance)}
                  </td>

                  <td className="px-6 py-4 text-center">

                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${style.badge}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${style.dot}`}
                      />

                      {customer.severity.toUpperCase()}

                    </span>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>
      )}

    </div>
  );
}