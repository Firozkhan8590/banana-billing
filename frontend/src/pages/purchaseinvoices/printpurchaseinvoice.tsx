import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getPurchaseInvoiceById } from '../../api/purchaseinvoice';
import type { PurchaseInvoiceResponse } from '../../types/purchaseinvoice';

export default function PrintPurchaseInvoicePage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [invoice, setInvoice] = useState<PurchaseInvoiceResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPurchaseInvoiceById(Number(id))
      .then((res) => setInvoice(res.data))
      .catch((error) => {
        console.error(error);
        toast.error('Failed to load invoice');
        navigate('/purchase-invoices');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (!invoice) return;
    const timer = setTimeout(() => {
      toast.dismiss();
      window.print();
    }, 300);
    return () => clearTimeout(timer);
  }, [invoice]);

  useEffect(() => {
    const handleAfterPrint = () => navigate('/purchase-invoices');
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg text-gray-500">Loading Invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg text-red-500">Invoice not found.</p>
      </div>
    );
  }

  const displayPending =
  Number(invoice.supplier.outstandingBalance) > 0
    ? Number(invoice.supplier.outstandingBalance)
    : Number(invoice.pendingAmount);

  return (
    <div className="bg-white p-4 text-[11px]">
      <style>{`
        @page { size: A4; margin: 8mm; }
      `}</style>

      <div className="print-area mx-auto max-w-4xl">
        <div className="border-b border-gray-400 pb-2">
          <div className="mb-2 text-center">
            <h1 className="text-xl font-bold tracking-wide">
              ABN & SONS
            </h1>
            <p className="text-xs text-gray-600">
              Purchase Invoice
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{invoice.supplier.name}</p>
              <p className="text-gray-600">{invoice.supplier.phoneNumber}</p>
            </div>

            <div className="text-right">
              <p>
                <span className="font-semibold">Invoice:</span> {invoice.invoiceNo}
              </p>

              <p>
                <span className="font-semibold">Date:</span>{" "}
                {new Date(invoice.invoiceDate).toLocaleDateString()}
              </p>

              <p>
                <span className="font-semibold">Payment:</span>{" "}
                {invoice.paymentMethod ?? "N/A"}
              </p>
            </div>
          </div>
        </div>

        <table className="mt-1.5 w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-400 text-left">
              <th className="py-0.5 pr-1">Product</th>
              <th className="py-0.5 px-1 text-right">Gross</th>
              <th className="py-0.5 px-1 text-right">Units</th>
              <th className="py-0.5 px-1 text-right">Stem</th>
              <th className="py-0.5 px-1 text-right">Net</th>
              <th className="py-0.5 px-1 text-right">Rate</th>
              <th className="py-0.5 pl-1 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="break-inside-avoid border-b border-gray-200">
                <td className="py-0.5 pr-1">{item.itemName}</td>
                <td className="py-0.5 px-1 text-right">{Number(item.totalQty).toFixed(2)}</td>
                <td className="py-0.5 px-1 text-right">{item.units}</td>
                <td className="py-0.5 px-1 text-right">{Number(item.stemFactor).toFixed(1)}</td>
                <td className="py-0.5 px-1 text-right">{Number(item.netQty).toFixed(2)}</td>
                <td className="py-0.5 px-1 text-right">₹{Number(item.rate).toFixed(2)}</td>
                <td className="py-0.5 pl-1 text-right font-medium">₹{Number(item.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-2 flex justify-end">
          <div className="w-48">
            <div className="flex justify-between border-t border-gray-300 py-0.5">
              <span>Total</span>
              <span>₹{Number(invoice.totalAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span>Paid</span>
              <span>₹{Number(invoice.paidAmount).toFixed(2)}</span>
            </div>
            {Number(invoice.outstandingPayment) > 0 && (
                <div className="flex justify-between py-0.5">
                  <span>Outstanding Payment</span>
                  <span>
                    ₹{Number(invoice.outstandingPayment).toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex justify-between border-t border-gray-400 py-0.5 font-semibold">
                <span>Pending</span>
                <span>₹{displayPending.toFixed(2)}</span>
              </div>
          </div>
        </div>

        {invoice.notes && (
          <p className="mt-1.5">
            <span className="font-semibold">Notes:</span> {invoice.notes}
          </p>
        )}
      </div>
    </div>
  );
}