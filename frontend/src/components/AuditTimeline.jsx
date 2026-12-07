
import {
  History,
  CheckCircle2,
  Pencil,
  Flag,
} from "lucide-react";

const actions = {
  invoice_approved: {
    label: "Invoice approved",
    icon: CheckCircle2,
    color: "text-green-600 bg-green-50",
  },

  invoice_corrected: {
    label: "Invoice corrected",
    icon: Pencil,
    color: "text-blue-600 bg-blue-50",
  },

  flagged_for_review: {
    label: "Flagged for review",
    icon: Flag,
    color: "text-amber-600 bg-amber-50",
  },
};

export default function AuditTimeline({
  logs = [],
}) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5">

      <div className="flex items-center gap-2 mb-5">
        <History size={21} className="text-blue-600" />

        <h2 className="font-semibold text-lg">
          Audit History
        </h2>
      </div>

      {logs.length === 0 ? (
        <p className="text-sm text-slate-500">
          No review actions recorded yet.
        </p>
      ) : (
        <div className="space-y-5">

          {logs.map((log) => {
            const config = actions[log.action] || {
              label: log.action,
              icon: History,
              color: "text-slate-600 bg-slate-100",
            };

            const Icon = config.icon;

            let details = log.details;

            try {
              details = JSON.parse(log.details);
            } catch {
              // Plain text audit entry.
            }

            return (
              <div key={log.id} className="flex gap-3">

                <div
                  className={`p-2 rounded-full h-fit ${config.color}`}
                >
                  <Icon size={18} />
                </div>

                <div className="flex-1 min-w-0">

                  <p className="text-sm font-semibold">
                    {config.label}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(log.created_at).toLocaleString(
                      "en-IN"
                    )}
                  </p>

                  {typeof details === "object" &&
                  details !== null ? (
                    <div className="mt-2 text-sm text-slate-600">

                      <p>{details.reason}</p>

                      {details.changes && (
                        <details className="mt-2">

                          <summary className="cursor-pointer text-blue-600">
                            View changed fields
                          </summary>

                          <pre className="text-xs bg-slate-50 p-3 rounded mt-2 overflow-auto">
                            {JSON.stringify(
                              details.changes,
                              null,
                              2
                            )}
                          </pre>

                        </details>
                      )}

                    </div>
                  ) : (
                    <p className="text-sm text-slate-600 mt-2">
                      {details}
                    </p>
                  )}

                </div>

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}
