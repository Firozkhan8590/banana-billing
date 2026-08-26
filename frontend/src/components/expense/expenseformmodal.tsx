import { useState, useEffect, type FormEvent } from 'react';
import { createExpense, updateExpense, type Expense, type ExpenseFormPayload } from '../../api/expense';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingExpense: Expense | null;
}

const CATEGORIES = ['Transport', 'Labour', 'Rent', 'Electricity', 'Maintenance', 'Misc'];

export default function ExpenseFormModal({ isOpen, onClose, onSaved, editingExpense }: Props) {
  const [form, setForm] = useState<ExpenseFormPayload>({
    expenseDate: new Date().toISOString().split('T')[0],
    category: 'Transport',
    description: '',
    amount: 0,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setForm({
        expenseDate: editingExpense.expenseDate,
        category: editingExpense.category,
        description: editingExpense.description ?? '',
        amount: Number(editingExpense.amount),
      });
    } else {
      setForm({
        expenseDate: new Date().toISOString().split('T')[0],
        category: 'Transport',
        description: '',
        amount: 0,
      });
    }
    setError('');
  }, [editingExpense, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.amount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        description: form.description?.trim() ? form.description : undefined,
      };
      if (editingExpense) {
        await updateExpense(editingExpense.id, payload);
      } else {
        await createExpense(payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 className="text-xl font-bold text-gray-800">
          {editingExpense ? 'Edit expense' : 'Add expense'}
        </h3>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Date
            </label>
            <input
              type="date"
              required
              value={form.expenseDate}
              onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Description (optional)
            </label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Lorry hire for stock pickup"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
              Amount
            </label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={form.amount || ''}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
            />
          </div>

          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-600 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingExpense ? 'Save changes' : 'Add expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}