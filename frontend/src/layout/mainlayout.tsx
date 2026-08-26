import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/sidebar";

export default function MainLayout() {
  const { logoutUser } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar
        active=""
        onLogout={logoutUser}
      />

      <main className="ml-64 flex-1 bg-gray-100 p-8">
        <Outlet />
      </main>
    </div>
  );
}