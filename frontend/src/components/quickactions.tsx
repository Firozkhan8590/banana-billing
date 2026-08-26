import {
  Plus,
  ShoppingCart,
  UserPlus,
  PackagePlus,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      title: "New Invoice",
      icon: ShoppingCart,
      color: "bg-green-600 hover:bg-green-700",
      onClick: () => {
        navigate("/sales-invoices/create");
      },
    },
    {
      title: "Add Customer",
      icon: UserPlus,
      color: "bg-blue-600 hover:bg-blue-700",
      onClick: () => navigate("/customers?open=add"),
    },
    {
      title: "Add Product",
      icon: PackagePlus,
      color: "bg-purple-600 hover:bg-purple-700",
      onClick: () => {
        navigate("/products?open=add");
      },
    },
    {
      title: "Record Expense",
      icon: Wallet,
      color: "bg-orange-500 hover:bg-orange-600",
      onClick: () => {
        navigate("/expenses?open=add");
      },
    },
  ];

  return (
    <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <Plus className="text-green-600" size={22} />

        <h2 className="text-lg font-bold text-gray-800">
          Quick Actions
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              onClick={action.onClick}
              className={`${action.color} flex flex-col items-center justify-center rounded-xl py-3 text-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
            >
              <Icon size={28} />

              <span className="mt-3 text-sm font-semibold">
                {action.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}