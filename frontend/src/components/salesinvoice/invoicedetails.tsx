import Select from 'react-select';
import type { PaymentMode } from '../../api/salesinvoice';

interface CustomerOption {
  value: number;
  label: string;
  outstandingBalance: number;
}

interface InvoiceDetailsProps {
  customer: CustomerOption | null;
  customerOptions: CustomerOption[];
  invoiceDate: string;
  paymentMethod: PaymentMode;
  paidAmount: number;
  pendingAmount: number;
  outstandingBalance: number;
  totalAmount: number;
  outstandingPayment: number;

  setCustomer: (customer: CustomerOption | null) => void;
  setInvoiceDate: (date: string) => void;
  setPaymentMethod: (method: PaymentMode) => void;
  setPaidAmount: (amount: number) => void;
  setOutstandingPayment: (amount: number) => void;
}

export default function InvoiceDetails({
  customer,
  customerOptions,
  invoiceDate,
  paymentMethod,
  paidAmount,
  pendingAmount,
  outstandingBalance,
  totalAmount,
  outstandingPayment,
  setCustomer,
  setInvoiceDate,
  setPaymentMethod,
  setPaidAmount,
  setOutstandingPayment,
}: InvoiceDetailsProps) {
  const customerOutstandingBalance = Number(customer?.outstandingBalance ?? 0);

  return (
    <div className="mb-6 rounded-2xl bg-white shadow">
      <div className="border-b px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-800">Invoice Details</h2>
      </div>

      <div className="grid grid-cols-12 gap-5 p-6">
        <div className="col-span-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">Customer</label>
          <Select
            options={customerOptions}
            value={customer}
            onChange={(value) => setCustomer(value)}
            placeholder="Search Customer..."
            className="text-sm"
          />
        </div>

        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">Invoice Date</label>
          <input
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-600 focus:outline-none"
          />
        </div>

        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">Payment</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMode)}>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank">Bank</option>
          </select>
        </div>

        {/* <div className="col-span-3">
          <label className="mb-2 block text-sm font-medium text-gray-700">Paid Amount</label>
          <input
            type="number"
            value={paidAmount === 0 ? '' : paidAmount}
            onChange={(e) => setPaidAmount(Number(e.target.value))}
            placeholder="enter paid amount"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right font-semibold focus:border-green-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 border-t bg-gray-50 px-6 py-4">
        <div className="col-span-6" />

        <div className="col-span-3">
          <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
            <p className="text-sm text-gray-500">Outstanding Balance</p>
            <h2 className="mt-1 text-2xl font-bold text-orange-600">
              ₹ {outstandingBalance.toFixed(2)}
            </h2>
          </div>
        </div> */}
        {Number(customer?.outstandingBalance ?? 0) > 0 && (
  <>
    <div className="col-span-3">
      <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
        <p className="text-sm text-gray-500">Outstanding Balance</p>
        <h2 className="mt-1 text-xl font-bold text-orange-600">
          ₹{Number(customer?.outstandingBalance).toFixed(2)}
        </h2>
      </div>
    </div>

    <div className="col-span-3">
      <label className="mb-2 block text-sm font-medium text-gray-700">Outstanding Payment</label>
      <input
        type="number"
        min="0"
        max={customerOutstandingBalance}
        value={outstandingPayment}
        onChange={(e) => setOutstandingPayment(Number(e.target.value))}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-green-600 focus:outline-none"
      />
    </div>
  </>
)}

{/* This one is always shown, regardless of outstanding balance */}
<div className="col-span-3">
  <label className="mb-2 block text-sm font-medium text-gray-700">Invoice Payment</label>
  <input
    type="number"
    min="0"
    max={totalAmount}
    value={paidAmount}
    onChange={(e) => setPaidAmount(Number(e.target.value))}
    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-green-600 focus:outline-none"
  />
</div>
        <div className="col-span-3">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-gray-500">Pending Amount</p>
            <h2 className="mt-1 text-2xl font-bold text-red-600">
              ₹ {pendingAmount.toFixed(2)}
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}