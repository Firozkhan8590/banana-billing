import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import toast from "react-hot-toast";

import {
  deleteProduct,
  listProducts,
  type Product,
} from "../../api/product";
import ProductTable from "../../components/products/producttable";
import ProductModal from "../../components/products/productmodal";
import DeleteProductModal from "../../components/products/deleteproductmodal";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const loadProducts = async (searchValue = search) => {
    try {
      setLoading(true);

      const response = await listProducts({
        search: searchValue,
        page,
        limit,
      });

      setProducts(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(search);
  }, [page, search]);

  const handleSearch = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;

    setSearch(value);
    setPage(1);
  };

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleDeleteProduct = (product: Product) => {
    setSelectedProduct(product);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedProduct) return;

    try {
      setDeleteLoading(true);

      const response = await deleteProduct(selectedProduct.id);

      toast.success(response.data.message);

      // If deleting the last item on a page,
      // move back one page.
      if (products.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadProducts(search);
      }

      setDeleteOpen(false);
      setSelectedProduct(null);
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Products
            </h1>

            <p className="mt-2 text-lg text-gray-500">
              View and manage all your products.
            </p>
          </div>

          <div className="flex items-center gap-4">

            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search product..."
                className="w-80 rounded-xl border py-3 pl-10 pr-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Add Product */}
            <button
              onClick={handleAddProduct}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-lg font-medium text-white hover:bg-green-700"
            >
              <Plus size={18} />
              Add Product
            </button>

          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

        <ProductTable
          products={products}
          loading={loading}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />

        {/* Footer / Pagination */}
        <div className="flex items-center justify-between border-t bg-gray-50 px-6 py-4">

          {/* Total */}
          <span className="text-sm text-gray-600">
            Total Products:{" "}
            <span className="font-semibold">
              {total}
            </span>
          </span>

          {/* Pagination */}
          {total > limit && (
            <div className="flex items-center gap-2">

              {/* Previous */}
              <button
                type="button"
                disabled={page === 1}
                onClick={() =>
                  setPage((currentPage) => currentPage - 1)
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &lt;&lt;
              </button>

              {/* Current Page */}
              <button
                type="button"
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white"
              >
                {page}
              </button>

              {/* Next */}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((currentPage) => currentPage + 1)
                }
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &gt;&gt;
              </button>

            </div>
          )}

        </div>
      </div>

      {/* Product Modal */}
      <ProductModal
        open={isModalOpen}
        product={selectedProduct}
        onClose={() => {
          setSelectedProduct(null);
          setIsModalOpen(false);
        }}
        onSuccess={() => {
          loadProducts(search);

          setSelectedProduct(null);
          setIsModalOpen(false);
        }}
      />

      {/* Delete Modal */}
      <DeleteProductModal
        open={deleteOpen}
        productName={selectedProduct?.name || ""}
        loading={deleteLoading}
        onClose={() => {
          setDeleteOpen(false);
          setSelectedProduct(null);
        }}
        onConfirm={confirmDelete}
      />

    </div>
  );
}