import { Trash2 } from "lucide-react";

interface DeleteSupplierModalProps {
  open: boolean;
  supplierName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteSupplierModal({
  open,
  supplierName,
  loading = false,
  onClose,
  onConfirm,
}: DeleteSupplierModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="p-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <Trash2
              size={28}
              className="text-red-600"
            />
          </div>

          <h2 className="mt-5 text-center text-xl font-bold text-gray-800">
            Delete Supplier
          </h2>

          <p className="mt-3 text-center text-gray-500">
            Are you sure you want to delete
          </p>

          <p className="mt-1 text-center font-semibold text-gray-800">
            {supplierName} ?
          </p>

          <p className="mt-3 text-center text-sm text-red-500">
            This action cannot be undone.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-gray-300 px-5 py-2.5 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="rounded-xl bg-red-600 px-5 py-2.5 text-white hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}