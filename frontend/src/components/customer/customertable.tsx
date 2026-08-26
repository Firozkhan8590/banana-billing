import { Pencil, Trash2 } from "lucide-react";
import type { Customer } from "../../api/customer";

interface CustomerTableProps {
  customers: Customer[];
  loading: boolean;
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export default function CustomerTable({
  customers,
  loading,
  total,
  page,
  limit,
  onPageChange,
  onEdit,
  onDelete,
}: CustomerTableProps) {
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-lg font-medium text-gray-500">
          Loading customers...
        </div>
      </div>
    );
  }

  if (!customers.length) {
    return (
      <div className="flex h-72 flex-col items-center justify-center">
        <div className="mb-4 text-6xl">👤</div>

        <h2 className="text-xl font-semibold text-gray-700">
          No Customers Found
        </h2>

        <p className="mt-2 text-gray-500">
          Click "Add Customer" to create your first customer.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed">

          <thead className="bg-gray-100 border-b border-gray-300">

            <tr>

              <th className="w-1/4 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                Customer Name
              </th>

              <th className="w-44 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                Phone
              </th>

              <th className="w-60 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                Email
              </th>

              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                Address
              </th>

              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                outstanding Balance
              </th>

              <th className="w-36 px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-700">
                Created
              </th>

              <th className="w-32 px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-700">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {customers.map((customer, index) => (

              <tr
                key={customer.id}
                className={`
                  border-b border-gray-200
                  hover:bg-green-50
                  transition-colors
                  ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                `}
              >

                <td className="px-6 py-5 font-semibold text-gray-800">
                  {customer.name}
                </td>

                <td className="px-6 py-5 text-gray-600">
                  {customer.phoneNumber}
                </td>

                <td className="px-6 py-5 text-gray-600">
                  {customer.email || "-"}
                </td>

                <td className="px-6 py-5 text-gray-600">
                  {customer.address || "-"}
                </td>

                <td className="px-6 py-5 text-gray-600">
                  ₹ {Number(customer.outstandingBalance ?? 0).toFixed(2)}
                </td>

                <td className="px-6 py-5 text-gray-600">
                  {new Date(customer.createdAt).toLocaleDateString()}
                </td>

                <td className="px-6 py-5">

                  <div className="flex justify-center gap-2">

                    <button
                      onClick={() => onEdit(customer)}
                      className="rounded-lg bg-green-100 p-2 transition hover:bg-green-200"
                    >
                      <Pencil
                        size={17}
                        className="text-green-700"
                      />
                    </button>

                    <button
                      onClick={() => onDelete(customer)}
                      className="rounded-lg bg-red-100 p-2 transition hover:bg-red-200"
                    >
                      <Trash2
                        size={17}
                        className="text-red-600"
                      />
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>
      </div>

      <div className="flex items-center justify-between border-t border-gray-300 bg-gray-50 px-6 py-4">
        <div className="text-base font-medium text-gray-700">
          Total Customers : <span className="font-bold">{total}</span>
        </div>

        {total > limit && (
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
              className="rounded-lg border border-gray-300 px-3 py-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              &lt;&lt;
            </button>

            {Array.from({ length: Math.ceil(total / limit) }, (_, index) => {
              const pageNumber = index + 1;

              return (
                <button
                  key={pageNumber}
                  onClick={() => onPageChange(pageNumber)}
                  className={`h-10 w-10 rounded-lg border font-semibold ${page === pageNumber
                      ? "border-green-600 bg-green-600 text-white"
                      : "border-gray-300 bg-white hover:bg-gray-100"
                    }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              disabled={page === Math.ceil(total / limit)}
              onClick={() => onPageChange(page + 1)}
              className="rounded-lg border border-gray-300 px-3 py-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              &gt;&gt;
            </button>
          </div>
        )}
      </div>
    </>
  );
}