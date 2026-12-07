
const colorStyles = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "blue",
  description,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="text-3xl font-bold text-slate-900 mt-3">
            {value}
          </h3>
        </div>

        <div
          className={`p-3 rounded-xl ${colorStyles[color]}`}
        >
          <Icon size={23} />
        </div>

      </div>

      <p className="text-xs text-slate-500 mt-4">
        {description}
      </p>

    </div>
  );
}
