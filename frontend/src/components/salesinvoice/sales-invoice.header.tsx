interface Props {
  invoiceDate: string;
}

export default function InvoiceHeader({ invoiceDate }: Props) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-xl bg-white p-5 shadow">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Create Sales Invoice</h1>
        <p className="mt-1 text-gray-500">Create a new customer invoice</p>
      </div>

      <div className="rounded-xl bg-green-600 px-6 py-4 text-white">
        <p className="text-sm">Invoice Date</p>
        <h2 className="text-xl font-bold">{invoiceDate}</h2>
      </div>
    </div>
  );
}