import Select from 'react-select';
import { Search, RotateCcw } from 'lucide-react';

interface SupplierOption {
  value: number;
  label: string;
}

interface Props {
  suppliers: SupplierOption[];
  selectedSupplier: SupplierOption | null;
  onSupplierChange: (supplier: SupplierOption | null) => void;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
}

export default function SupplierLedgerFilters({
  suppliers,
  selectedSupplier,
  onSupplierChange,
  onSearch,
  onReset,
  loading = false,
}: Props) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Supplier <span className="text-red-500">*</span>
          </label>

          <Select
            options={suppliers}
            value={selectedSupplier}
            onChange={(value) => onSupplierChange(value)}
            placeholder="Select Supplier"
            isClearable
            isSearchable
            menuPortalTarget={document.body}
            styles={{
              control: (base) => ({
                ...base,
                minHeight: 44,
                borderRadius: 8,
              }),
              menuPortal: (base) => ({
                ...base,
                zIndex: 9999,
              }),
            }}
          />
        </div>

        <div className="flex flex-wrap justify-start gap-3 lg:justify-end">
          <button
            onClick={onSearch}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            <Search size={18} />
            {loading ? 'Searching...' : 'Search'}
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-2 rounded-lg bg-gray-500 px-5 py-2.5 text-white transition hover:bg-gray-600"
          >
            <RotateCcw size={18} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}