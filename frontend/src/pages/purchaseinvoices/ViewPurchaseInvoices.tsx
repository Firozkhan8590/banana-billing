import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getPurchaseInvoiceById } from '../../api/purchaseinvoice';

type PurchaseInvoice = {
  id: number;
  invoiceNo: string;
  supplier: {
    name: string;
  };
  invoiceDate: string;
  paymentMethod?: string | null;
  totalAmount: number | string;
  paidAmount: number | string;
  pendingAmount: number | string;
  outstandingPayment?: number | string | null;
  notes?: string | null;
  items: Array<{
    id: number | string;
    itemName: string;
    totalQty: number | string;
    units: string | number;
    stemFactor: number | string;
    deductionQty: number | string;
    netQty: number | string;
    rate: number | string;
    amount: number | string;
  }>;
};

export default function ViewPurchaseInvoicePage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<PurchaseInvoice | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPurchaseInvoiceById(Number(id))
      .then((res) => setInvoice(res.data))
      .catch(() => toast.error('Failed to load invoice'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-lg text-gray-500">Loading Invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-lg text-red-500">Invoice not found.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-7xl rounded-lg bg-white shadow">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Purchase Invoice</h1>
            <p className="mt-1 text-sm text-gray-500">View Invoice Details</p>
          </div>
          <div className="rounded-lg bg-green-100 px-4 py-2 text-lg font-semibold text-green-700">
            {invoice.invoiceNo}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Supplier</label>
              <p className="mt-1 text-lg font-semibold text-gray-800">{invoice.supplier.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Invoice Date</label>
              <p className="mt-1 text-lg text-gray-800">{invoice.invoiceDate}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Payment Method</label>
              <p className="mt-1 text-lg text-gray-800">{invoice.paymentMethod ?? 'Not recorded'}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Total Amount</label>
              <p className="mt-1 text-lg font-semibold text-green-600">₹ {Number(invoice.totalAmount).toFixed(2)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Paid Amount</label>
              <p className="mt-1 text-lg text-blue-600">₹ {Number(invoice.paidAmount).toFixed(2)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Outstanding Payment
              </label>

              <p className="mt-1 text-lg font-semibold text-orange-600">
                ₹ {Number(invoice.outstandingPayment).toFixed(2)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Pending Amount</label>
              <p className="mt-1 text-lg font-semibold text-red-600">₹ {Number(invoice.pendingAmount).toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="border-t px-6 py-5">
          <h2 className="mb-2 text-lg font-semibold text-gray-800">Notes</h2>
          <div className="min-h-[80px] rounded-lg border bg-gray-50 p-4 text-gray-700">
            {invoice.notes?.trim() ? invoice.notes : 'No notes available.'}
          </div>
        </div>

        <div className="border-t px-6 py-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-800">Invoice Items</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-3 text-left">Product</th>
                  <th className="border px-4 py-3 text-center">Gross Qty</th>
                  <th className="border px-4 py-3 text-center">Units</th>
                  <th className="border px-4 py-3 text-center">Stem</th>
                  <th className="border px-4 py-3 text-center">Deduction</th>
                  <th className="border px-4 py-3 text-center">Net Qty</th>
                  <th className="border px-4 py-3 text-right">Rate</th>
                  <th className="border px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.length > 0 ? (
                  invoice.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="border px-4 py-3 font-medium">{item.itemName}</td>
                      <td className="border px-4 py-3 text-center">{Number(item.totalQty).toFixed(2)}</td>
                      <td className="border px-4 py-3 text-center">{item.units}</td>
                      <td className="border px-4 py-3 text-center">{Number(item.stemFactor).toFixed(1)}</td>
                      <td className="border px-4 py-3 text-center">{Number(item.deductionQty).toFixed(2)}</td>
                      <td className="border px-4 py-3 text-center font-medium">{Number(item.netQty).toFixed(2)}</td>
                      <td className="border px-4 py-3 text-right">₹ {Number(item.rate).toFixed(2)}</td>
                      <td className="border px-4 py-3 text-right font-semibold text-green-700">
                        ₹ {Number(item.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="border py-10 text-center text-gray-500">
                      No invoice items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border-t px-6 py-6">
          <div className="ml-auto w-full max-w-sm rounded-lg border bg-gray-50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-gray-600">Total Amount</span>
              <span className="font-semibold text-green-700">₹ {Number(invoice.totalAmount).toFixed(2)}</span>
            </div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-gray-600">Paid Amount</span>
              <span className="font-semibold text-blue-600">₹ {Number(invoice.paidAmount).toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-3 text-lg font-bold">
              <span>Pending Amount</span>
              <span className="text-red-600">₹ {Number(invoice.pendingAmount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            type="button"
            onClick={() => navigate('/purchase-invoices')}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium text-gray-700 hover:bg-gray-100"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => navigate(`/purchase-invoices/edit/${invoice.id}`)}
            className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
          >
            Edit Invoice
          </button>
          <button
            type="button"
            onClick={() => navigate(`/purchase-invoices/print/${invoice.id}`)}
            className="rounded-lg bg-green-600 px-5 py-2 font-medium text-white hover:bg-green-700"
          >
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}