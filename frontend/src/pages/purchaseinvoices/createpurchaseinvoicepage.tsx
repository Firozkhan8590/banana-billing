import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { listSuppliers } from '../../api/supplier';
import { listProducts } from '../../api/product';
import { createPurchaseInvoice } from '../../api/purchaseinvoice';


import PurchaseInvoiceHeader from '../../components/purchaseinvoice/purchase-invoice.header';
import PurchaseInvoiceDetails from '../../components/purchaseinvoice/invoicedetails';
import ProductTable from '../../components/purchaseinvoice/producttable';

import InvoiceFooter from '../../components/purchaseinvoice/invoice-footer';
import type { CreatePurchaseInvoicePayload, PaymentMethod } from '../../types/purchaseinvoice';
import InvoiceSummary from '../../components/salesinvoice/invoice-summary';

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

export default function CreatePurchaseInvoicePage() {
  const navigate = useNavigate();

  const [supplier, setSupplier] = useState<SupplierOption | null>(null);
  const [supplierOptions, setSupplierOptions] = useState<SupplierOption[]>([]);
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);

  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [paidAmount, setPaidAmount] = useState('');
const [outstandingPayment, setOutstandingPayment] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listSuppliers({ page: 1, limit: 500 })
      .then((res) =>
        setSupplierOptions(
          res.data.data.map((s) => ({
            value: s.id,
            label: s.name,
            outstandingBalance: Number(s.outstandingBalance ?? 0),
          })),
        )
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
  }, []);

  const totalAmount = useMemo(
    () =>
      items.reduce((sum, item) => {
        const netQty = Math.max(item.totalQty - item.units * item.stemFactor, 0);
        return sum + netQty * item.rate;
      }, 0),
    [items],
  );

 const pendingAmount = useMemo(() => {
    const paid = parseFloat(paidAmount || '0');
    return Math.max(totalAmount - paid, 0);
  }, [totalAmount, paidAmount]);

  const remainingOutstandingBalance = useMemo(() => {
    if (!supplier) return 0;

    const outstanding = parseFloat(outstandingPayment || '0');

    return Math.max(
      supplier.outstandingBalance - outstanding,
      0
    );
  }, [supplier, outstandingPayment]);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.totalQty || 0), 0),
    [items],
  );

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
    field: string,
  ) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();

    // accept string field from child; only handle known fields
    if (field === 'rate') {
      addNewRow();
      setTimeout(() => {
        const selects = document.querySelectorAll('.product-select input') as NodeListOf<HTMLInputElement>;
        selects[rowIndex + 1]?.focus();
      }, 100);
    }
  };

  const resetForm = () => {
    setSupplier(null);
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('Cash');
    setPaidAmount('');
    setOutstandingPayment('');
    setNotes('');
    setItems([emptyRow()]);
  };

  const handleSave = async () => {
    if (!supplier) {
      toast.error('Select supplier');
      return;
    }

    const validItems = items.filter((item) => item.productId && item.totalQty > 0);
    if (validItems.length === 0) {
      toast.error('Add at least one product');
      return;
    }

    const payload: CreatePurchaseInvoicePayload = {
      supplierId: supplier.value,
      invoiceDate,
      paymentMethod,
      paidAmount: parseFloat(paidAmount || '0'),
      outstandingPayment: parseFloat(outstandingPayment || '0'),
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
      await createPurchaseInvoice(payload);
      toast.success('Purchase invoice created successfully');
      resetForm();
      navigate('/purchase-invoices');
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPrint = async () => {
  if (!supplier) {
    toast.error("Select supplier");
    return;
  }

  const validItems = items.filter(
    (item) => item.productId && item.totalQty > 0
  );

  if (validItems.length === 0) {
    toast.error("Add at least one product");
    return;
  }

  const payload: CreatePurchaseInvoicePayload = {
    supplierId: supplier.value,
    invoiceDate,
    paymentMethod,
    paidAmount: parseFloat(paidAmount || '0'),
    outstandingPayment: parseFloat(outstandingPayment || '0'),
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

    const response = await createPurchaseInvoice(payload);
    console.log(response, 'resssss')
    toast.success("Purchase invoice created successfully");

    // Backend should return the created invoice id
    const invoiceId = response.data.id;

    // Open print page
    window.open(
      `/purchase-invoices/print/${invoiceId}`,
      "_blank"
    );

    resetForm();

    navigate("/purchase-invoices");
  } catch (error: any) {
    toast.error(
      error?.response?.data?.message ??
        "Failed to save invoice"
    );
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <PurchaseInvoiceHeader invoiceDate={invoiceDate} />

      <PurchaseInvoiceDetails
          supplier={supplier}
          supplierOptions={supplierOptions}
          invoiceDate={invoiceDate}
          paymentMethod={paymentMethod}
          paidAmount={paidAmount}
          outstandingPayment={outstandingPayment}
          pendingAmount={pendingAmount}
          remainingOutstandingBalance={remainingOutstandingBalance}
          setSupplier={setSupplier}
          setInvoiceDate={setInvoiceDate}
          setPaymentMethod={setPaymentMethod}
          setPaidAmount={setPaidAmount}
          setOutstandingPayment={setOutstandingPayment}
        />

      <ProductTable
        items={items}
        productOptions={productOptions}
        addNewRow={addNewRow}
        removeRow={removeRow}
        updateItem={updateItem}
        handleProductChange={handleProductChange}
        handleEnter={handleEnter}
      />

      <InvoiceSummary
        totalProducts={items.filter(item => item.productId !== null).length}
        totalQuantity={totalQuantity}
        totalAmount={totalAmount}
        paidAmount={paidAmount === '' ? 0 : parseFloat(paidAmount)}
        pendingAmount={pendingAmount}
      />

      <InvoiceFooter isSaving={saving} onSave={handleSave} onReset={resetForm} onSaveAndPrint={handleSaveAndPrint}/>
    </div>
  );
}


