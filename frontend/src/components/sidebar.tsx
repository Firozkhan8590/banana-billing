import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Truck,
  Package,
  ShoppingCart,
  ClipboardList,
  Wallet,
  BookOpen,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  active: string;
  onLogout?: () => void;
}

const menus = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { title: "Customers", icon: Users, path: "/customers" },
  { title: "Suppliers", icon: Truck, path: "/suppliers" },
  { title: "Products", icon: Package, path: "/products" },
  { title: "Sales Invoice", icon: ShoppingCart, path: "/sales-invoices" },
  { title: "Purchase Invoice", icon: ClipboardList, path: "/purchase-invoices" },
  { title: "Expenses", icon: Wallet, path: "/expenses" },
  { title: "Customer Ledger", icon: BookOpen, path: "/customer-ledger" },
  { title: "Supplier Ledger", icon: BookOpen, path: "/supplier-ledger" },
];

export default function Sidebar({ active, onLogout }: SidebarProps) {
  const navigate = useNavigate();

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-green-800 text-white shadow-xl">
      <div className="border-b border-green-600 px-6 py-6">
        <h1 className="text-2xl font-bold">Code Banana</h1>
      </div>

      <nav className="flex-1 px-3 py-5">
        {menus.map((menu) => {
          const Icon = menu.icon;
          return (
            <button
              key={menu.title}
              onClick={() => navigate(menu.path)}
              className={`mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-all
                ${
                  active === menu.title
                    ? "bg-white text-green-700 font-semibold shadow"
                    : "hover:bg-green-600"
                }`}
            >
              <Icon size={20} />
              {menu.title}
            </button>
          );
        })}
      </nav>

      {onLogout && (
        <div className="border-t border-green-600 p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 py-3 font-semibold transition hover:bg-green-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      )}
    </aside>
  );
}