import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";

import {
  deleteSupplier,
  listSuppliers,
  type Supplier,
} from "../../api/supplier";
import SupplierTable from "../../components/supplier/suppliertable";
import SupplierModal from "../../components/supplier/suppliermodal";
import DeleteSupplierModal from "../../components/supplier/deletesuppliermodal";
import toast from "react-hot-toast";



export default function SupplierPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedSupplier, setSelectedSupplier] =
    useState<Supplier | null>(null);

  // const loadSuppliers = async (searchValue = "") => {
  //   try {
  //     setLoading(true);

  //     const response = await listSuppliers({
  //       search: searchValue,
  //     });

  //     setSuppliers(response.data.data);
  //   } catch (error) {
  //     console.error(error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const loadSuppliers = async (
  pageNumber = page,
  searchValue = search
) => {
  try {
    setLoading(true);

    const response = await listSuppliers({
      page: pageNumber,
      limit,
      search: searchValue,
    });

    setSuppliers(response.data.data);
    setTotal(response.data.total);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleSearch = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;

    setSearch(value);
    setPage(1);
    loadSuppliers(1,value);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    loadSuppliers(newPage, search);
  };

  const handleAddSupplier = () => {
    setSelectedSupplier(null);
    setIsModalOpen(true);
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleDeleteSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedSupplier) return;

    try {
      setDeleteLoading(true);

      const response = await deleteSupplier(selectedSupplier.id);

      toast.success(response.data.message);

      await loadSuppliers();

      setDeleteOpen(false);
      setSelectedSupplier(null);
    } catch (error) {
      console.error(error);
       toast.error("Something went wrong");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">
              Suppliers
            </h1>

            <p className="mt-2 text-lg text-gray-500">
              View and manage all your suppliers.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search supplier..."
                className="w-80 rounded-xl border py-3 pl-10 pr-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button
              onClick={handleAddSupplier}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-lg font-medium text-white hover:bg-green-700"
            >
              <Plus size={18} />
              Add Supplier
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <SupplierTable
            suppliers={suppliers}
            loading={loading}
            total={total}
            page={page}
            limit={limit}
            onPageChange={handlePageChange}
            onEdit={handleEditSupplier}
            onDelete={handleDeleteSupplier}
          />
      </div>

      <SupplierModal
        open={isModalOpen}
        supplier={selectedSupplier}
        onClose={() => {
          setSelectedSupplier(null);
          setIsModalOpen(false);
        }}
        onSuccess={() => {
          loadSuppliers();

          setSelectedSupplier(null);
          setIsModalOpen(false);
        }}
      />

      <DeleteSupplierModal
        open={deleteOpen}
        supplierName={selectedSupplier?.name || ""}
        loading={deleteLoading}
        onClose={() => {
          setDeleteOpen(false);
          setSelectedSupplier(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}