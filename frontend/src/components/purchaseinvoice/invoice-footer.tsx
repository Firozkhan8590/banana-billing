import { Save, RotateCcw, Printer } from 'lucide-react';

interface InvoiceFooterProps {
  isSaving: boolean;
  onSave: () => void;
  onSaveAndPrint: () => void;
  onReset: () => void;
}

export default function InvoiceFooter({
  isSaving,
  onSave,
  onSaveAndPrint,
  onReset,
}: InvoiceFooterProps) {
  return (
    <div className="mt-6 flex items-center justify-end gap-4 rounded-2xl bg-white p-5 shadow">
      <button
        type="button"
        onClick={onReset}
        disabled={isSaving}
        className="flex items-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RotateCcw size={18} />
        Reset
      </button>

      <button
        type="button"
        onClick={onSave}
        disabled={isSaving}
        className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
      >
        <Save size={18} />
        {isSaving ? 'Saving...' : 'Save Invoice'}
      </button>

      <button
        type="button"
        onClick={onSaveAndPrint}
        disabled={isSaving}
        className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
      >
        <Printer size={18} />
        {isSaving ? 'Saving...' : 'Save & Print'}
      </button>
    </div>
  );
}