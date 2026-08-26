import Select from 'react-select';
import type { PaymentMethod } from '../../types/purchaseinvoice';


interface SupplierOption {
  value: number;
  label: string;
  outstandingBalance: number;
  
}

interface Props {
  supplier: SupplierOption | null;
  supplierOptions: SupplierOption[];
  invoiceDate: string;
  paymentMethod: PaymentMethod;
  paidAmount: string;
  outstandingPayment: string;
  pendingAmount: number;
  remainingOutstandingBalance: number;
  setSupplier: (supplier: SupplierOption | null) => void;
  setInvoiceDate: (date: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setPaidAmount: (amount: string) => void;
  setOutstandingPayment: (amount: string) => void;
}

export default function PurchaseInvoiceDetails({
  supplier,
  supplierOptions,
  invoiceDate,
  paymentMethod,
  paidAmount,
  outstandingPayment,
  pendingAmount,
  remainingOutstandingBalance,
  setSupplier,
  setInvoiceDate,
  setPaymentMethod,
  setPaidAmount,
  setOutstandingPayment
}: Props) {
  return (
    <div className="mb-6 rounded-2xl bg-white shadow">
      <div className="border-b px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-800">Invoice Details</h2>
      </div>

      <div className="grid grid-cols-12 gap-5 p-6">
        {/* Supplier */}
        <div className="col-span-5">
          <label className="mb-2 block text-sm font-medium text-gray-700">Supplier</label>
          <Select
            options={supplierOptions}
            value={supplier}
            onChange={(value) => setSupplier(value)}
            placeholder="Search Supplier..."
            className="text-sm"
          />
        </div>

      

        {/* Invoice Date */}
        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">Invoice Date</label>
          <input
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-600 focus:outline-none"
          />
        </div>

        {/* Payment Method */}
        <div className="col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">Payment</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-600 focus:outline-none"
          >
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Bank">Bank</option>
          </select>
        </div>

        {/* Outstanding Payment */}
         {supplier && supplier.outstandingBalance > 0 && (
<div className="col-span-3">
  <label className="mb-2 block text-sm font-medium text-gray-700">
    Outstanding Payment
  </label>

  <input
  type="text"
  inputMode="decimal"
  value={outstandingPayment}
  onChange={(e) => {
    const value = e.target.value;

    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setOutstandingPayment(value);
    }
  }}
  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right font-semibold focus:border-green-600 focus:outline-none"
/>
</div>
         )}

        {/* Paid Amount */}
        <div className="col-span-3">
  <label className="mb-2 block text-sm font-medium text-gray-700">
    Invoice Payment
  </label>

 <input
  type="text"
  inputMode="decimal"
  value={paidAmount}
  onChange={(e) => {
    const value = e.target.value;

    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setPaidAmount(value);
    }
  }}
  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right font-semibold focus:border-green-600 focus:outline-none"
/>
  </div>
      </div>

        <div className="flex justify-end gap-4 border-t bg-gray-50 px-6 py-4">

  {supplier && supplier.outstandingBalance > 0 && (
    <div className="w-64 rounded-xl border border-orange-200 bg-orange-50 p-4">
      <p className="text-sm text-gray-500">
        Outstanding Balance
      </p>

      <h2 className="mt-1 text-2xl font-bold text-orange-600">
        ₹ {remainingOutstandingBalance.toFixed(2)}
      </h2>
    </div>
  )}

  <div className="w-64 rounded-xl border border-red-200 bg-red-50 p-4">
    <p className="text-sm text-gray-500">
      Pending Amount
    </p>

    <h2 className="mt-1 text-2xl font-bold text-red-600">
      ₹ {pendingAmount.toFixed(2)}
    </h2>
  </div>

</div>
    </div>
  );
}