import type { ReactNode } from "react";

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color: "blue" | "purple" | "orange" | "red";
}

const colors = {
  blue: {
    bg: "bg-blue-100",
    text: "text-blue-600",
  },
  purple: {
    bg: "bg-purple-100",
    text: "text-purple-600",
  },
  orange: {
    bg: "bg-orange-100",
    text: "text-orange-600",
  },
  red: {
    bg: "bg-red-100",
    text: "text-red-600",
  },
};

export default function SummaryCard({
  title,
  value,
  icon,
  color,
}: SummaryCardProps) {
  const style = colors[color];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-800">
            {value}
          </h2>
        </div>

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl ${style.bg} ${style.text}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}