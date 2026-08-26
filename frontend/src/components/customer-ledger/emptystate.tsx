import { BookOpen } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-12">

      <div className="flex flex-col items-center justify-center">

        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">

          <BookOpen
            size={40}
            className="text-green-600"
          />

        </div>

        <h2 className="text-2xl font-bold text-gray-800 mt-6">
          Customer Ledger
        </h2>

        <p className="text-gray-500 mt-2 text-center max-w-md">
          Select a customer from the dropdown above and click
          <span className="font-semibold text-green-600"> Search </span>
          to view their complete billing history, payments, and pending balance.
        </p>

      </div>

    </div>
  );
}