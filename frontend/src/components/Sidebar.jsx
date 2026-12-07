
import { NavLink } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Files,
  Shield,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Invoice History",
    path: "/invoices",
    icon: Files,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-950 text-white min-h-screen fixed left-0 top-0 flex flex-col">

      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-xl">
            <ShieldCheck size={26} />
          </div>

          <div>
            <h1 className="font-bold text-lg">
              InvoiceGuard
            </h1>
            <p className="text-xs text-slate-400">
              AI Verification System
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-900 rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-400 mb-2">
            <Shield size={16} />
            <span className="text-xs font-semibold">
              Human-in-the-loop
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            AI extracts. Rules verify.
            Humans make the final decision.
          </p>
        </div>

        <p className="text-xs text-slate-500 mt-4 text-center">
          InvoiceGuard AI v1.0
        </p>
      </div>

    </aside>
  );
}
