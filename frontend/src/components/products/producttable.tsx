import { Pencil, Trash2, Package } from "lucide-react";
import type { Product } from "../../api/product";

interface ProductTableProps {
    products: Product[];
    loading: boolean;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

export default function ProductTable({
    products,
    loading,
    onEdit,
    onDelete,
}: ProductTableProps) {
    if (loading) {
        return (
            <div className="flex justify-center py-10 text-lg">
                Loading products...
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center py-16 text-gray-500">
                <Package size={50} className="mb-3" />
                <p className="text-lg font-medium">No products found.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full">
                <thead className="border-b bg-gray-50">
                    <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Product Name
                        </th>

                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Unit
                        </th>

                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Default Rate
                        </th>

                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                            Created
                        </th>

                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {products.map((product) => (
                        <tr
                            key={product.id}
                            className="border-b hover:bg-gray-50"
                        >
                            <td className="px-6 py-4 text-lg font-semibold text-gray-800">
                                {product.name}
                            </td>

                            <td className="px-6 py-4 text-lg text-gray-700">
                                {product.unit || "-"}
                            </td>

                            <td className="px-6 py-4 text-lg text-gray-700">
                                {product.defaultRate ?? "-"}
                            </td>

                            <td className="px-6 py-4 text-lg text-gray-700">
                                {product.createdAt
                                    ? new Date(product.createdAt).toLocaleDateString()
                                    : "-"}
                            </td>

                            <td className="px-6 py-4">
                                <div className="flex justify-center gap-3">
                                    <button
                                        onClick={() => onEdit(product)}
                                        className="rounded-lg bg-blue-100 p-2 text-blue-600 transition hover:bg-blue-200"
                                    >
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        onClick={() => onDelete(product)}
                                        className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            
        </div>
    );
}