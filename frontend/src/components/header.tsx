import { Bell, UserCircle } from "lucide-react";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export default function Header({
  title = "Good Morning 👋",
  subtitle = "Welcome back! Here's today's business summary.",
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between rounded-xl bg-white px-8 py-5 shadow-sm">

      {/* Left */}

      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {title}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {subtitle}
        </p>
      </div>

      {/* Right */}

      <div className="flex items-center gap-5">

        {/* Notification */}

        <button className="relative rounded-full bg-gray-100 p-3 transition hover:bg-gray-200">

          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"></span>

        </button>

        {/* User */}

        <div className="flex items-center gap-3">

          <UserCircle
            size={42}
            className="text-green-700"
          />

          <div>

            <p className="font-semibold text-gray-800">
              Admin
            </p>

            <p className="text-sm text-gray-500">
              Administrator
            </p>

          </div>

        </div>

      </div>

    </header>
  );
}