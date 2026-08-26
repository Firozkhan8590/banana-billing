import { useState, useEffect, type FormEvent } from 'react';
import { createCustomer, updateCustomer, type Customer, type CustomerFormPayload } from '../api/customer';


interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingCustomer: Customer | null; // null = create mode, object = edit mode
}

export default function CustomerFormModal({ isOpen, onClose, onSaved, editingCustomer }: Props) {
  const [form, setForm] = useState<CustomerFormPayload>({
    name: '',
    phoneNumber: '',
    email: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingCustomer) {
      setForm({
        name: editingCustomer.name,
        phoneNumber: editingCustomer.phoneNumber,
        email: editingCustomer.email ?? '',
        address: editingCustomer.address ?? '',
      });
    } else {
      setForm({ name: '', phoneNumber: '', email: '', address: '' });
    }
    setError('');
  }, [editingCustomer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        email: form.email?.trim() ? form.email : undefined,
        address: form.address?.trim() ? form.address : undefined,
      };
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, payload);
      } else {
        await createCustomer(payload);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
      <div className="w-full max-w-md rounded-md bg-white p-6 shadow-xl">
        <h3 className="font-display text-xl font-medium text-ink">
          {editingCustomer ? 'Edit customer' : 'Add customer'}
        </h3>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <Field label="Name">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/15"
            />
          </Field>
          <Field label="Phone number">
            <input
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/15"
            />
          </Field>
          <Field label="Email (optional)">
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/15"
            />
          </Field>
          <Field label="Address (optional)">
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/15"
            />
          </Field>

          {error && <p className="rounded-md bg-clay/10 px-3 py-2 text-sm text-clay">{error}</p>}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-ink/15 px-4 py-2 text-sm text-ink/70 hover:bg-ink/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-leaf px-4 py-2 text-sm font-medium text-paper hover:bg-leaf-light disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingCustomer ? 'Save changes' : 'Add customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[11px] uppercase tracking-wide text-ink/45">
        {label}
      </label>
      {children}
    </div>
  );
}