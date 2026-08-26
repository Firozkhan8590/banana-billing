import Select from "react-select";
import { Search, RotateCcw } from "lucide-react";

interface CustomerOption {
  value: number;
  label: string;
}

interface LedgerFiltersProps {
  customers: CustomerOption[];
  selectedCustomer: CustomerOption | null;
  onCustomerChange: (customer: CustomerOption | null) => void;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
}

export default function LedgerFilters({
  customers,
  selectedCustomer,
  onCustomerChange,
  onSearch,
  onReset,
  loading = false,
}: LedgerFiltersProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">

        {/* Customer */}
        <div className="lg:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Customer <span className="text-red-500">*</span>
          </label>

          <Select
            options={customers}
            value={selectedCustomer}
            onChange={(value) => onCustomerChange(value)}
            placeholder="Select Customer"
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

        {/* Buttons */}
        <div className="flex flex-wrap justify-start lg:justify-end gap-3">
          <button
            onClick={onSearch}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white transition disabled:opacity-50"
          >
            <Search size={18} />
            {loading ? "Searching..." : "Search"}
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gray-500 hover:bg-gray-600 text-white transition"
          >
            <RotateCcw size={18} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}