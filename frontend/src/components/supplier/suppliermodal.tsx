import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    createSupplier,
    updateSupplier,
    type Supplier,
} from "../../api/supplier";
import toast from "react-hot-toast";

interface SupplierModalProps {
    open: boolean;
    supplier: Supplier | null;
    onClose: () => void;
    onSuccess: () => void;
}

export default function SupplierModal({
    open,
    supplier,
    onClose,
    onSuccess,
}: SupplierModalProps) {
    const [name, setName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [outstandingBalance, setOutstandingBalance] = useState(0);

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (supplier) {
            setName(supplier.name);
            setPhoneNumber(supplier.phoneNumber);
            setEmail(supplier.email || "");
            setAddress(supplier.address || "");
            setOutstandingBalance(Number(supplier.outstandingBalance) || 0);
        } else {
            resetForm();
        }
    }, [supplier, open]);

    const resetForm = () => {
        setName("");
        setPhoneNumber("");
        setEmail("");
        setAddress("");
        setOutstandingBalance(0);
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error("Supplier name is required");
            return;
        }

        if (!phoneNumber.trim()) {
            toast.error("Phone number is required");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                name,
                phoneNumber,
                ...(email.trim() && { email: email.trim() }),
                ...(address.trim() && { address: address.trim() }),
                outstandingBalance,
            };

            let response;

            if (supplier) {
                response = await updateSupplier(supplier.id, payload);
            } else {
                response = await createSupplier(payload);
            }

            toast.success(response.data.message);

            onSuccess();
            resetForm();
        } catch (error) {
            console.error(error);
            toast.error("Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b px-6 py-5">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                            {supplier ? "Edit Supplier" : "Add Supplier"}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Enter supplier details below.
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >
                    <div>
                        <label className="mb-2 block text-base font-medium">
                            Supplier Name *
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-xl border px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Phone Number *
                        </label>

                        <input
                            type="text"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            className="w-full rounded-xl border px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Address
                        </label>

                        <textarea
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full resize-none rounded-xl border px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Outstanding Balance
                            </label>

                            <input
                            type="number"
                            min={0}
                            value={outstandingBalance}
                            onChange={(e) => setOutstandingBalance(Number(e.target.value))}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2"
                            />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border px-5 py-3 text-lg hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-green-600 px-6 py-3 text-lg text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : supplier
                                    ? "Update Supplier"
                                    : "Save Supplier"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}