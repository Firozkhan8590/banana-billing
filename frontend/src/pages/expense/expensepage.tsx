import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  RotateCcw,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  listExpenses,
  deleteExpense,
  type Expense,
} from "../../api/expense";

import ExpenseFormModal from "../../components/expense/expenseformmodal";

const CATEGORIES = [
  "Transport",
  "Labour",
  "Rent",
  "Electricity",
  "Maintenance",
  "Misc",
];

const formatCurrency = (amount: string | number) => {
  const value = Number(amount);

  return `₹${(Number.isNaN(value) ? 0 : value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<Expense | null>(null);

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const limit = 10;

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await listExpenses({
        search,
        category: category || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        page,
        limit,
        sortBy: "expenseDate",
        sortOrder: "DESC",
      });

      setExpenses(response.data.data);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error(error);
      setError("Could not load expenses.");
    } finally {
      setLoading(false);
    }
  }, [search, category, dateFrom, dateTo, page]);

  // Search/filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (page !== 1) {
        setPage(1);
      } else {
        fetchExpenses();
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search, category, dateFrom, dateTo]);

  // Page changes
  useEffect(() => {
    fetchExpenses();
  }, [page]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const handleAddExpense = () => {
    setEditingExpense(null);
    setModalOpen(true);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const handleDeleteExpense = (expense: Expense) => {
    setDeleteId(expense.id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleteLoading(true);

      await deleteExpense(deleteId);

      toast.success("Expense deleted successfully");

      setDeleteId(null);

      // If deleting the last item on a page,
      // move back one page when necessary.
      if (expenses.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchExpenses();
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not delete this expense.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalOnPage = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  return (
    <div className="min-h-full p-6">

      {/* Header */}
      <div className="mb-5 rounded-2xl border bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Expenses
            </h1>

            <p className="mt-1 text-gray-500">
              View and manage all your business expenses.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddExpense}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-green-700"
          >
            <Plus size={19} />
            Add Expense
          </button>

        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 rounded-2xl border bg-white p-5 shadow-sm">

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Expense History
            </h2>

            <p className="text-sm text-gray-500">
              Search and filter your expenses
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search category / notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Category */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          >
            <option value="">All Categories</option>

            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* From Date */}
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />

          {/* To Date */}
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />

        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

        <div className="overflow-x-auto">
          <table className="min-w-full">

            <thead className="bg-gray-50">
              <tr>

                <th className="border-b px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Date
                </th>

                <th className="border-b px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Category
                </th>

                <th className="border-b px-6 py-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Description
                </th>

                <th className="border-b px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Amount
                </th>

                <th className="border-b px-6 py-4 text-center text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Actions
                </th>

              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-16 text-center text-sm text-gray-500"
                  >
                    Loading expenses...
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-16 text-center"
                  >
                    <div className="flex flex-col items-center">

                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                        <Search
                          size={22}
                          className="text-gray-400"
                        />
                      </div>

                      <p className="font-medium text-gray-700">
                        No expenses found
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Try changing your search or filters.
                      </p>

                    </div>
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="transition hover:bg-green-50/40"
                  >

                    <td className="border-b px-6 py-4 text-sm text-gray-700">
                      {expense.expenseDate}
                    </td>

                    <td className="border-b px-6 py-4">
                      <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {expense.category}
                      </span>
                    </td>

                    <td className="border-b px-6 py-4 text-sm text-gray-600">
                      {expense.description || "-"}
                    </td>

                    <td className="border-b px-6 py-4 text-right text-sm font-semibold text-gray-800">
                      {formatCurrency(expense.amount)}
                    </td>

                    <td className="border-b px-6 py-4">
                      <div className="flex justify-center gap-2">

                        <button
                          type="button"
                          onClick={() => handleEditExpense(expense)}
                          title="Edit expense"
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-600 transition hover:bg-green-200"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(expense)}
                          title="Delete expense"
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600 transition hover:bg-red-200"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-4 border-t bg-gray-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="text-sm text-gray-600">
            <span>
              Total Expenses:{" "}
              <span className="font-semibold text-gray-800">
                {total}
              </span>
            </span>

            {expenses.length > 0 && (
              <span className="ml-5">
                Current Page Amount:{" "}
                <span className="font-semibold text-gray-800">
                  {formatCurrency(totalOnPage)}
                </span>
              </span>
            )}
          </div>

          {/* Show pagination only when more than 10 */}
          {total > limit && (
            <div className="flex items-center gap-2">

              {/* Previous */}
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &lt;&lt;
              </button>

              {/* Current Page */}
              <span className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white">
                {page}
              </span>

              {/* Next */}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                &gt;&gt;
              </button>

            </div>
          )}

        </div>

      </div>

      {/* Delete Modal */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">

            <div className="border-b px-6 py-5">
              <h2 className="text-lg font-semibold text-gray-800">
                Delete Expense
              </h2>
            </div>

            <div className="px-6 py-6">
              <p className="text-gray-600">
                Are you sure you want to delete this expense?
              </p>

              <p className="mt-2 text-sm text-red-500">
                This action cannot be undone.
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t px-6 py-4">

              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={deleteLoading}
                className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* Expense Modal */}
      <ExpenseFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingExpense(null);
        }}
        onSaved={() => {
          setModalOpen(false);
          setEditingExpense(null);
          fetchExpenses();
        }}
        editingExpense={editingExpense}
      />

    </div>
  );
}