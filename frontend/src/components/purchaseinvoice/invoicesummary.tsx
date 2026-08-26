interface InvoiceSummaryProps {
  totalProducts: number;
  totalQuantity: number;
  totalAmount: number;
  paidAmount: number;
  outstandingPayment: number;
  pendingAmount: number;
}

export default function InvoiceSummary({
  totalProducts,
  totalQuantity,
  totalAmount,
  paidAmount,
  outstandingPayment,
  pendingAmount,
}: InvoiceSummaryProps) {
  const cards = [
    {
      title: 'Products',
      value: totalProducts,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Total Qty',
      value: totalQuantity.toFixed(2),
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      title: 'Grand Total',
      value: `₹ ${totalAmount.toFixed(2)}`,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Paid',
      value: `₹ ${paidAmount.toFixed(2)}`,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Outstanding',
      value: `₹ ${outstandingPayment.toFixed(2)}`,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      title: 'Pending',
      value: `₹ ${pendingAmount.toFixed(2)}`,
      color: pendingAmount > 0 ? 'text-red-600' : 'text-green-600',
      bg: pendingAmount > 0 ? 'bg-red-50' : 'bg-green-50',
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-6 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`rounded-xl border ${card.bg} p-5 shadow-sm`}
        >
          <p className="text-sm text-gray-500">
            {card.title}
          </p>

          <h2 className={`mt-2 text-2xl font-bold ${card.color}`}>
            {card.value}
          </h2>
        </div>
      ))}
    </div>
  );
}