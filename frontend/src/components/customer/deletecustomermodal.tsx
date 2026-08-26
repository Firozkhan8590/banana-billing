import { Trash2 } from "lucide-react";

interface DeleteCustomerModalProps {
  open: boolean;
  customerName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteCustomerModal({
  open,
  customerName,
  loading = false,
  onClose,
  onConfirm,
}: DeleteCustomerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">

        <div className="p-6">

          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto">

            <Trash2
              size={28}
              className="text-red-600"
            />

          </div>

          <h2 className="mt-5 text-center text-xl font-bold text-gray-800">
            Delete Customer
          </h2>

          <p className="mt-3 text-center text-gray-500">
            Are you sure you want to delete
          </p>

          <p className="text-center font-semibold text-gray-800 mt-1">
            {customerName} ?
          </p>

          <p className="text-center text-sm text-red-500 mt-3">
            This action cannot be undone.
          </p>

        </div>

        <div className="border-t px-6 py-4 flex justify-end gap-3">

          <button
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-60"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>

        </div>

      </div>

    </div>
  );
}