import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { listCustomers } from '../../api/customer';
import { getProductById, listProducts } from '../../api/product';
import { createSalesInvoice, type CreateSalesInvoicePayload, type PaymentMode } from '../../api/salesinvoice';
import InvoiceHeader from '../../components/salesinvoice/sales-invoice.header';
import InvoiceDetails from '../../components/salesinvoice/invoicedetails';
import InvoiceSummary from '../../components/salesinvoice/invoice-summary';
import InvoiceFooter from '../../components/salesinvoice/invoice-footer';
import ProductTable from '../../components/salesinvoice/producttable';


interface CustomerOption {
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

export default function CreateInvoicePage() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<CustomerOption | null>(null);
  const [customerOptions, setCustomerOptions] = useState<CustomerOption[]>([]);
  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);

  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMode>('cash');
  const [paidAmount, setPaidAmount] = useState(0);
  const [outstandingPayment, setOutstandingPayment] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCustomers({ page: 1, limit: 500 })
      .then((res) => {
        setCustomerOptions(
          res.data.data.map((c: any) => ({
            value: c.id,
            label: c.name,
            outstandingBalance: Number(c.outstandingBalance ?? 0),
          })),
        );
      })
      .catch(() => toast.error('Failed to load customers'));

    listProducts({ page: 1, limit: 500 })
      .then((res) => {
        setProductOptions(
          res.data.data.map((p: any) => ({
            value: p.id,
            label: p.name,
            rate: Number(p.defaultRate ?? 0),
          })),
        );
      })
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

  const pendingAmount = useMemo(() => Math.max(totalAmount - paidAmount, 0), [totalAmount, paidAmount]);

  const extraPayment = useMemo(
  () => Math.max(paidAmount - totalAmount, 0),
  [paidAmount, totalAmount],
);

const displayOutstandingBalance = useMemo(
    () => Math.max((customer?.outstandingBalance ?? 0) - extraPayment, 0),
    [customer, extraPayment],
  );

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

  const handleProductChange = async (
  index: number,
  product: ProductOption | null,
) => {
  // Handle clear/reset
  if (!product) {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        product: null,
        productId: null,
        itemName: "",
        rate: 0,
      };
      return updated;
    });
    return;
  }

  try {
    const res = await getProductById(product.value);

    const productData = res.data.data;

    setItems((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        product,
        productId: productData.id,
        itemName: productData.name,
        rate: Number(productData.defaultRate),
      };

      return updated;
    });
  } catch {
    toast.error("Failed to load product details");
  }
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

    if (field === 'rate') {
      addNewRow();
      setTimeout(() => {
        const selects = document.querySelectorAll('.product-select input') as NodeListOf<HTMLInputElement>;
        selects[rowIndex + 1]?.focus();
      }, 100);
    }
  };

  

  const resetForm = () => {
  const resetItems = [emptyRow()];

  setCustomer(null);
  setInvoiceDate(new Date().toISOString().split("T")[0]);
  setPaymentMethod("cash");
  setPaidAmount(0);
  setOutstandingPayment(0);
  setNotes("");
  setItems(resetItems);
};

useEffect(() => {
  console.log("Items State:", items);
}, [items]);

  const handleSave = async () => {
    if (!customer) {
      toast.error('Select customer');
      return;
    }

    const validItems = items.filter((item) => item.productId && item.totalQty > 0);
    console.log(validItems,'itemssss')
    if (validItems.length === 0) {
      toast.error('Add at least one product');
      return;
    }

    const payload: CreateSalesInvoicePayload = {
      customerId: customer.value,
      invoiceDate,
      paymentMode: paymentMethod,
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
      await createSalesInvoice(payload);
      toast.success('Invoice created successfully');
      resetForm();
      navigate('/sales-invoices');
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndPrint = async () => {
  if (!customer) {
    toast.error('Please select a customer');
    return;
  }

  const validItems = items.filter(
    (item) => item.productId && item.totalQty > 0,
  );

  if (validItems.length === 0) {
    toast.error('Please add at least one product');
    return;
  }

  const payload: CreateSalesInvoicePayload = {
    customerId: customer.value,
    invoiceDate,
    paymentMode: paymentMethod,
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

    const res = await createSalesInvoice(payload);

    toast.success('Invoice saved successfully');

    // Get the created invoice id
    const invoiceId = res.data.id;

    // Open print page in a new tab
    window.open(`/sales-invoices/print/${invoiceId}`, '_blank');

    // Reset the form (or navigate if you prefer)
    resetForm();
  } catch (error: any) {
    toast.error(
      error?.response?.data?.message ?? 'Failed to save invoice',
    );
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <InvoiceHeader invoiceDate={invoiceDate} />

      <InvoiceDetails
        customer={customer}
        customerOptions={customerOptions}
        invoiceDate={invoiceDate}
        paymentMethod={paymentMethod}
        paidAmount={paidAmount}
        pendingAmount={pendingAmount}
        outstandingBalance={displayOutstandingBalance}
        totalAmount={totalAmount}
        outstandingPayment={outstandingPayment}
        setCustomer={setCustomer}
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
        paidAmount={paidAmount}
        pendingAmount={pendingAmount}
      />

      <InvoiceFooter
        isSaving={saving}
        onSave={handleSave}
        onSaveAndPrint={handleSaveAndPrint}
        onReset={resetForm}
        />
    </div>
  );
}