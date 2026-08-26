import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import toast from "react-hot-toast";

import {
  deleteCustomer,
  listCustomers,
  type Customer,
} from "../../api/customer";

import DeleteCustomerModal from "../../components/customer/deletecustomermodal";
import CustomerTable from "../../components/customer/customertable";
import CustomerModal from "../../components/customer/customermodal";

export default function CustomerPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const loadCustomers = async (
  pageNumber = page,
  searchValue = search
) => {
  try {
    setLoading(true);

    const response = await listCustomers({
      search: searchValue,
      page: pageNumber,
      limit,
    });

    setCustomers(response.data.data);
    setTotal(response.data.total);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadCustomers(page, search);
  }, [page, search]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleAddCustomer = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDeleteCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCustomer) return;

    try {
      setDeleteLoading(true);

      await deleteCustomer(selectedCustomer.id);

      toast.success("Customer deleted successfully");

      await loadCustomers(page, search);

      setDeleteOpen(false);
      setSelectedCustomer(null);
    } catch (error: any) {
      // Shows the real backend message ("Cannot delete - this record is
      // still linked to other data...") instead of a generic failure.
      console.error(error);
      toast.error(error.response?.data?.message ?? "Failed to delete customer");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Customers</h1>
            <p className="mt-2 text-gray-500">View and manage all your customers.</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search customer..."
                className="w-80 rounded-xl border py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button
              onClick={handleAddCustomer}
              className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-white hover:bg-green-700"
            >
              <Plus size={18} />
              Add Customer
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <CustomerTable
            customers={customers}
            loading={loading}
            total={total}
            page={page}
            limit={limit}
            onPageChange={handlePageChange}
            onEdit={handleEditCustomer}
            onDelete={handleDeleteCustomer}
          />
      </div>

      <CustomerModal
        open={isModalOpen}
        customer={selectedCustomer}
        onClose={() => {
          setSelectedCustomer(null);
          setIsModalOpen(false);
        }}
        onSuccess={() => {
          loadCustomers(page, search);
          setSelectedCustomer(null);
          setIsModalOpen(false);
        }}
      />

      <DeleteCustomerModal
        open={deleteOpen}
        customerName={selectedCustomer?.name || ""}
        loading={deleteLoading}
        onClose={() => {
          setDeleteOpen(false);
          setSelectedCustomer(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}