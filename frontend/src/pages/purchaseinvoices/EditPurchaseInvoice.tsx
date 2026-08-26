import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Select from 'react-select';
import toast from 'react-hot-toast';

import { listSuppliers } from '../../api/supplier';
import { listProducts } from '../../api/product';
import { getPurchaseInvoiceById, updatePurchaseInvoice } from '../../api/purchaseinvoice';
import type { CreatePurchaseInvoicePayload, PaymentMethod } from '../../types/purchaseinvoice';
import { Info } from 'lucide-react';

interface SupplierOption {
  value: number;
  label: string;
  outstandingBalance: number;
}

interface ProductOption {
  value: number;
  label: string;
  rate: number;
}

interface InvoiceItem {
  product: ProductOption | null;
  productId: number | null;
  itemName: string;
  totalQty: number;
  units: number;
  stemFactor: number;
  rate: number;
}

const emptyRow = (): InvoiceItem => ({
  product: null,
  productId: null,
  itemName: '',
  totalQty: 0,
  units: 0,
  stemFactor: 0,
  rate: 0,
});

export default function EditPurchaseInvoicePage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [supplier, setSupplier] = useState<SupplierOption | null>(null);
  const [supplierOptions, setSupplierOptions] = useState<SupplierOption[]>([]);
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [invoiceNo, setInvoiceNo] = useState('');

  const [invoiceDate, setInvoiceDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [paidAmount, setPaidAmount] = useState(0);
  const [outstandingPayment, setOutstandingPayment] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([emptyRow()]);
  const [originalItems, setOriginalItems] = useState<InvoiceItem[]>([]);
  const [displayPendingAmount, setDisplayPendingAmount] = useState(0);
  const [previousPendingAmount, setPreviousPendingAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listSuppliers({ page: 1, limit: 500 })
      .then((res) =>
        setSupplierOptions(
          res.data.data.map((s: any) => ({
            value: s.id,
            label: s.name,
            outstandingBalance: Number(s.outstandingBalance ?? 0),
          })),
        ),
      )
      .catch(() => toast.error('Failed to load suppliers'));

    listProducts({ page: 1, limit: 500 })
      .then((res) =>
        setProductOptions(
          res.data.data.map((p: any) => ({
            value: p.id,
            label: p.name,
            rate: Number(p.defaultRate ?? 0),
          })),
        ),
      )
      .catch(() => toast.error('Failed to load products'));

    if (!id) return;

    setLoading(true);

    getPurchaseInvoiceById(Number(id))
      .then((res) => {
        const data = res.data;

        setInvoiceNo(data.invoiceNo);
        setSupplier({
          value: data.supplier.id,
          label: data.supplier.name,
          outstandingBalance: Number(data.supplier.outstandingBalance ?? 0),
        });

        setInvoiceDate(data.invoiceDate);
        setPaymentMethod(data.paymentMethod ?? 'Cash');
        setPaidAmount(Number(data.paidAmount));
        setOutstandingPayment(Number(data.outstandingPayment ?? 0));
        setNotes(data.notes ?? '');
        setDisplayPendingAmount(Number(data.displayPendingAmount ?? 0));
        setPreviousPendingAmount(Number(data.pendingAmount ?? 0));
        const loadedItems =
          data.items?.map((item: any) => ({
            product: {
              value: item.productId,
              label: item.itemName,
              rate: Number(item.rate),
            },
            productId: item.productId,
            itemName: item.itemName,
            totalQty: Number(item.totalQty),
            units: Number(item.units),
            stemFactor: Number(item.stemFactor),
            rate: Number(item.rate),
          })) ?? [emptyRow()];

        setItems(loadedItems);
        setOriginalItems(JSON.parse(JSON.stringify(loadedItems)));
      })
      .catch((error) => {
        console.error(error);
        toast.error('Failed to load invoice');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const updateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleProductChange = (index: number, product: ProductOption | null) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        product,
        productId: product?.value ?? null,
        itemName: product?.label ?? '',
        rate: product?.rate ?? 0,
      };
      return updated;
    });
  };

  const addNewRow = () => setItems((prev) => [...prev, emptyRow()]);

  const removeRow = (index: number) => {
    if (items.length === 1) {
      setItems([emptyRow()]);
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEnter = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIndex: number,
    field: 'totalQty' | 'units' | 'stemFactor' | 'rate',
  ) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();

    if (field === 'rate') {
      addNewRow();
      setTimeout(() => {
        const selects = document.querySelectorAll('.product-select input') as NodeListOf<HTMLInputElement>;
        selects[rowIndex + 1]?.focus();
      }, 100);
    }
  };

  const totalAmount = useMemo(
    () =>
      items.reduce((sum, item) => {
        const netQty = Math.max(item.totalQty - item.units * item.stemFactor, 0);
        return sum + netQty * item.rate;
      }, 0),
    [items],
  );

  // const pendingAmount = useMemo(() => Math.max(totalAmount - paidAmount, 0), [totalAmount, paidAmount]);
  // Replace your existing pendingAmount useMemo with this:
  const itemsChanged = useMemo(() => {
    return JSON.stringify(items) !== JSON.stringify(originalItems);
  }, [items, originalItems]);
  console.log(itemsChanged, 'chnagedddd')
  const pendingAmount = useMemo(() => {
    // No changes: current invoice pending is already
    // included in supplier outstanding balance.
    if (!itemsChanged) {
      return displayPendingAmount;
    }

    // After editing, show only the change in pending
    // compared with the original invoice pending.
    const currentPending = Math.max(totalAmount - paidAmount, 0);

    return currentPending - previousPendingAmount;
  }, [
    itemsChanged,
    displayPendingAmount,
    previousPendingAmount,
    totalAmount,
    paidAmount,
  ]);

  const displayOutstandingBalance = useMemo(
    () => Number(supplier?.outstandingBalance ?? 0),
    [supplier],
  );

  const handleUpdate = async () => {
    if (!id) return;
    if (!supplier) {
      toast.error('Please select a supplier');
      return;
    }

    const validItems = items.filter((item) => item.productId && item.totalQty > 0);
    if (validItems.length === 0) {
      toast.error('Please add at least one product');
      return;
    }

    if (outstandingPayment > displayOutstandingBalance) {
      toast.error('Outstanding payment cannot exceed outstanding balance');
      return;
    }

    const payload: CreatePurchaseInvoicePayload = {
      supplierId: supplier.value,
      invoiceDate,
      paymentMethod,
      paidAmount,
      outstandingPayment,
      notes,
      items: validItems.map((item) => ({
        productId: item.productId!,
        itemName: item.itemName,
        totalQty: Number(item.totalQty),
        units: Number(item.units),
        stemFactor: Number(item.stemFactor),
        rate: Number(item.rate),
      })),
    };

    try {
      setSaving(true);
      await updatePurchaseInvoice(Number(id), payload);
      toast.success('Invoice updated successfully');
      navigate('/purchase-invoices');
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Failed to update invoice');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAndPrint = async () => {
    if (!id) return;

    if (!supplier) {
      toast.error('Please select a supplier');
      return;
    }

    const validItems = items.filter((item) => item.productId && item.totalQty > 0);

    if (validItems.length === 0) {
      toast.error('Please add at least one product');
      return;
    }

    if (outstandingPayment > displayOutstandingBalance) {
      toast.error('Outstanding payment cannot exceed outstanding balance');
      return;
    }

    const payload: CreatePurchaseInvoicePayload = {
      supplierId: supplier.value,
      invoiceDate,
      paymentMethod,
      paidAmount,
      outstandingPayment,
      notes,
      items: validItems.map((item) => ({
        productId: item.productId!,
        itemName: item.itemName,
        totalQty: Number(item.totalQty),
        units: Number(item.units),
        stemFactor: Number(item.stemFactor),
        rate: Number(item.rate),
      })),
    };

    try {
      setSaving(true);

      await updatePurchaseInvoice(Number(id), payload);

      toast.success('Invoice updated successfully');

      setTimeout(() => {
        toast.dismiss();
        navigate(`/purchase-invoices/print/${id}`);
      }, 800);
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Failed to update invoice');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-lg text-gray-500">Loading Invoice...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-7xl rounded-lg bg-white shadow">
        <div className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Edit Purchase Invoice</h1>
              <p className="mt-1 text-sm text-gray-500">Invoice No : {invoiceNo}</p>
            </div>

            <div className="rounded-lg bg-green-600 px-5 py-3 text-white">
              <p className="text-xs">Invoice Date</p>
              <p className="text-lg font-bold">{invoiceDate}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">Supplier</label>
            <Select
              options={supplierOptions}
              value={supplier}
              isDisabled
              placeholder="Search Supplier"
              styles={{
                control: (base) => ({
                  ...base,
                  backgroundColor: '#f3f4f6',
                  cursor: 'not-allowed',
                }),
              }}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Invoice Date</label>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full rounded border px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full rounded border px-3 py-2"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank">Bank</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Invoice Payment</label>
            <input
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(Number(e.target.value))}
              className="w-full rounded border px-3 py-2"
            />
          </div>

          {displayOutstandingBalance > 0 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">Outstanding Balance</label>
                <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3">
                  <span className="text-xl font-bold text-orange-600">
                    ₹ {displayOutstandingBalance.toFixed(2)}
                  </span>
                  <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <Info className="h-3.5 w-3.5" />
                    <span>Current invoice pending is already included</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Outstanding Payment</label>
                <input
                  type="number"
                  min={0}
                  max={displayOutstandingBalance}
                  value={outstandingPayment}
                  onChange={(e) => setOutstandingPayment(Number(e.target.value))}
                  className="w-full rounded border px-3 py-2"
                />
              </div>
            </>
          )}

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium">Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded border px-3 py-2"
            />
          </div>
        </div>

        <div className="overflow-x-auto px-6">
          <table className="min-w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Product</th>
                <th className="border p-2">Gross Qty</th>
                <th className="border p-2">Units</th>
                <th className="border p-2">Stem</th>
                <th className="border p-2">Net Qty</th>
                <th className="border p-2">Rate</th>
                <th className="border p-2">Amount</th>
                <th className="border p-2"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const deduction = item.units * item.stemFactor;
                const netQty = Math.max(item.totalQty - deduction, 0);
                const amount = netQty * item.rate;

                return (
                  <tr key={index}>
                    <td className="w-72 border p-2">
                      <div className="product-select">
                        <Select
                          className="w-full"
                          classNamePrefix="react-select"
                          options={productOptions}
                          value={item.product}
                          onChange={(value) => handleProductChange(index, value)}
                          placeholder="Search Product..."
                          menuPortalTarget={document.body}
                          menuPosition="fixed"
                          styles={{
                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                          }}
                        />
                      </div>
                    </td>
                    <td className="border p-2">
                      <input
                        type="number"
                        value={item.totalQty}
                        onChange={(e) => updateItem(index, 'totalQty', Number(e.target.value))}
                        onKeyDown={(e) => handleEnter(e, index, 'totalQty')}
                        className="w-24 rounded border px-2 py-1"
                      />
                    </td>
                    <td className="border p-2">
                      <input
                        type="number"
                        value={item.units}
                        onChange={(e) => updateItem(index, 'units', Number(e.target.value))}
                        onKeyDown={(e) => handleEnter(e, index, 'units')}
                        className="w-20 rounded border px-2 py-1"
                      />
                    </td>
                    <td className="border p-2">
                      <select
                        value={item.stemFactor}
                        onChange={(e) => updateItem(index, 'stemFactor', Number(e.target.value))}
                        className="rounded border px-2 py-1"
                      >
                        {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </td>
                    <td className="border p-2 font-medium">{netQty.toFixed(2)}</td>
                    <td className="border p-2">
                      <input
                        type="number"
                        value={item.rate}
                        onChange={(e) => updateItem(index, 'rate', Number(e.target.value))}
                        onKeyDown={(e) => handleEnter(e, index, 'rate')}
                        className="w-24 rounded border px-2 py-1"
                      />
                    </td>
                    <td className="border p-2 font-semibold">₹ {amount.toFixed(2)}</td>
                    <td className="border p-2">
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        className="rounded bg-red-500 px-3 py-1 text-white hover:bg-red-600"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 border-t px-6 py-6">
          <div className="ml-auto w-full max-w-sm space-y-3">
            <div className="flex items-center justify-between text-lg">
              <span>Total Amount</span>
              <span className="font-semibold">₹ {totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-lg">
              <span>Paid Amount</span>
              <span className="font-semibold">₹ {paidAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-3 text-xl font-bold text-green-700">
              <span>Pending Amount</span>
              <span>₹ {pendingAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            type="button"
            onClick={() => navigate('/purchase-invoices')}
            className="rounded-lg border border-gray-300 bg-white px-6 py-2 font-medium text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleUpdate}
            className="rounded-lg bg-green-600 px-8 py-2 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Updating...' : 'Update Invoice'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleUpdateAndPrint}
            className="rounded-lg bg-blue-600 px-8 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Updating...' : 'Update & Print'}
          </button>
        </div>
      </div>
    </div>
  );
}