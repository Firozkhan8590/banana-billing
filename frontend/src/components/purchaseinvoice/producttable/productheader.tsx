interface ProductHeaderProps {
  onAddRow: () => void;
}

export default function ProductHeader({ onAddRow }: ProductHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b bg-white px-5 py-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">Products</h2>
        <p className="text-sm text-gray-500">Add products to the invoice</p>
      </div>

      <button
        type="button"
        onClick={onAddRow}
        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
      >
        + Add Row
      </button>
    </div>
  );
}