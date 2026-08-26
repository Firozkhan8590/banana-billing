import { useAuth } from "../context/AuthContext";

interface Props {
  greeting: string;
}

export default function Topbar({ greeting }: Props) {
  const { logoutUser } = useAuth();

  return (
    <div className="flex items-center justify-between border-b bg-white px-8 py-5 shadow-sm">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {greeting} 👋
        </h1>

        <p className="text-sm text-gray-500">
          Welcome to Banana Billing System
        </p>
      </div>

      <button
        onClick={logoutUser}
        className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
      >
        Logout
      </button>
    </div>
  );
}