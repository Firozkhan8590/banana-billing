import { BookOpen } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="rounded-xl bg-white p-12 shadow-sm">
      <div className="flex flex-col items-center justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <BookOpen size={40} className="text-green-600" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-800">Supplier Ledger</h2>
        <p className="mt-2 max-w-md text-center text-gray-500">
          Select a supplier from the dropdown above and click
          <span className="font-semibold text-green-600"> Search </span>
          to view their complete purchase history, payments, and pending balance.
        </p>
      </div>
    </div>
  );
}