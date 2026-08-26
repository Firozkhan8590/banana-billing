import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
 
  createCustomer,
  updateCustomer,
  type Customer,
} from "../../api/customer";

interface CustomerModalProps {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CustomerModal({
  open,
  customer,
  onClose,
  onSuccess,
}: CustomerModalProps) {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [outstandingBalance, setOutstandingBalance] = useState<number | "">("");

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhoneNumber(customer.phoneNumber);
      setEmail(customer.email || "");
      setAddress(customer.address || "");
      setOutstandingBalance(customer.outstandingBalance ?? "");
    } else {
      resetForm();
    }
  }, [customer, open]);

  const resetForm = () => {
    setName("");
    setPhoneNumber("");
    setEmail("");
    setAddress("");
    setOutstandingBalance("");
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Customer name is required");
      return;
    }

    if (!phoneNumber.trim()) {
      alert("Phone number is required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        ...(email.trim() && { email: email.trim() }),
        ...(address.trim() && { address: address.trim() }),
        ...(outstandingBalance !== "" && {
          outstandingBalance,
        }),
      };

      if (customer) {
        await updateCustomer(customer.id, payload);
      } else {
        await createCustomer(payload);
      }

      onSuccess();
      resetForm();
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex justify-center items-center">

      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">

        <div className="flex justify-between items-center border-b px-6 py-5">

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {customer ? "Edit Customer" : "Add Customer"}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Enter customer details below.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X size={20} />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5"
        >

          <div>

            <label className="block mb-2 text-sm font-medium">
              Customer Name *
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

          </div>

          <div>

            <label className="block mb-2 text-sm font-medium">
              Phone Number *
            </label>

            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

          </div>

          <div>

            <label className="block mb-2 text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

          </div>

          <div>

            <label className="block mb-2 text-sm font-medium">
              Address
            </label>

            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />

          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Outstanding Balance (optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={outstandingBalance}
              onChange={(e) =>setOutstandingBalance( e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0.00"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-600 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">
              Any existing dues from before this software (e.g. from your paper records)
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : customer
                ? "Update Customer"
                : "Save Customer"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}