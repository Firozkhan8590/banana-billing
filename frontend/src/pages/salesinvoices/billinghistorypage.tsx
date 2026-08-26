import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { deleteSalesInvoice, listSalesInvoices, type SalesInvoice } from '../../api/salesinvoice';
import { Eye, Pencil, Trash2 } from 'lucide-react';

export default function BillingHistoryPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<SalesInvoice[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [total, setTotal] = useState(0);
  const [customerId, setCustomerId] = useState<number | undefined>();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await listSalesInvoices({
        page,
        limit,
        search,
        customerId,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setInvoices(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [page, limit]);

  useEffect(() => {
    if (page !== 1) {
      setPage(1);
      return;
    }

    const timer = setTimeout(() => {
      loadInvoices();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, customerId, dateFrom, dateTo]);

  const totalPages = Math.ceil(total / limit);

  const handleResetFilters = () => {
    setSearch('');
    setCustomerId(undefined);
    setDateFrom('');
    setDateTo('');
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await deleteSalesInvoice(deleteId);
      toast.success('Invoice deleted successfully');
      setDeleteId(null);
      loadInvoices();
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Failed to delete invoice');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="rounded-lg bg-white shadow">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-800">Billing History</h1>
          <button
            onClick={() => navigate('/sales-invoices/create')}
            className="rounded-lg bg-green-600 px-5 py-2 font-medium text-white hover:bg-green-700"
          >
            + Create Invoice
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4">
          <input
            type="text"
            placeholder="Search Invoice / Customer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border px-3 py-2"
          />
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-lg border px-3 py-2"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-lg border px-3 py-2"
          />
          <button
            onClick={handleResetFilters}
            className="rounded-lg border bg-gray-100 px-4 py-2 hover:bg-gray-200"
          >
            Reset Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-3 text-left">Invoice No</th>
                <th className="border px-4 py-3 text-left">Customer</th>
                <th className="border px-4 py-3 text-left">Date</th>
                <th className="border px-4 py-3 text-center">Payment</th>
                <th className="border px-4 py-3 text-right">Total</th>
                <th className="border px-4 py-3 text-right">Paid</th>
                <th className="border px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">Loading invoices...</td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">No invoices found</td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-3">{invoice.invoiceNo}</td>
                    <td className="border px-4 py-3">{invoice.customer.name}</td>
                    <td className="border px-4 py-3">{invoice.invoiceDate}</td>
                    <td className="border px-4 py-3 text-center">{invoice.paymentMode ?? '-'}</td>
                    <td className="border px-4 py-3 text-right">₹ {Number(invoice.totalAmount).toFixed(2)}</td>
                    <td className="border px-4 py-3 text-right">₹ {Number(invoice.paidAmount).toFixed(2)}</td>
                    <td className="border px-4 py-3">
                      <div className="flex justify-center gap-2">

                        {/* View */}
                        <button
                          onClick={() => navigate(`/sales-invoices/${invoice.id}`)}
                          title="View Invoice"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200"
                        >
                          <Eye size={16} />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => navigate(`/sales-invoices/edit/${invoice.id}`)}
                          title="Edit Invoice"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-600 hover:bg-green-200"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => setDeleteId(invoice.id)}
                          title="Delete Invoice"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t bg-gray-50 px-6 py-4">
          <span className="text-sm text-gray-600">
            Showing {invoices.length} invoices
          </span>

          <div className="flex items-center gap-4">
            {/* Total always visible */}
            <span className="text-sm text-gray-600">
              Total:{' '}
              <span className="font-semibold text-gray-800">
                {total}
              </span>
            </span>

            {/* Pagination only after 25 */}
            {total > limit && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((prev) => prev - 1)}
                  disabled={page === 1 || loading}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  &lt;&lt;
                </button>

                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;

                  return (
                    <button
                      key={pageNumber}
                      onClick={() => setPage(pageNumber)}
                      disabled={loading}
                      className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-medium ${page === pageNumber
                        ? 'border-green-600 bg-green-600 text-white'
                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                        } disabled:cursor-not-allowed`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={page >= totalPages || loading}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  &gt;&gt;
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
            <div className="border-b px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-800">Delete Invoice</h2>
            </div>
            <div className="px-6 py-5">
              <p className="text-gray-600">Are you sure you want to delete this invoice?</p>
              <p className="mt-2 text-sm text-red-500">This action cannot be undone.</p>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={deleteLoading}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}