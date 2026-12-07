
import { UserCircle, CalendarDays } from "lucide-react";

export default function Header() {
  const today = new Date().toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">

      <div>
        <h2 className="font-semibold text-slate-800">
          Accounts Payable Workspace
        </h2>

        <p className="text-xs text-slate-500 mt-1">
          Invoice extraction and verification
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={17} />
          {today}
        </div>

        <div className="h-8 w-px bg-slate-200" />

        <div className="flex items-center gap-3">
          <UserCircle
            size={34}
            className="text-slate-500"
          />

          <div>
            <p className="text-sm font-medium">
              Accounts Clerk
            </p>
            <p className="text-xs text-slate-500">
              Demo workspace
            </p>
          </div>
        </div>

      </div>
    </header>
  );
}
