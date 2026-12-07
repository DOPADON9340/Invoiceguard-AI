
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function ValidationPanel({
  validation,
}) {
  const issues = validation?.issues || [];

  const errors = issues.filter(
    (issue) => issue.severity === "error"
  );

  const warnings = issues.filter(
    (issue) => issue.severity === "warning"
  );

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5">

      <div className="flex items-center gap-2 mb-5">

        <ShieldCheck
          size={22}
          className="text-blue-600"
        />

        <h2 className="font-semibold text-lg">
          Validation Results
        </h2>

      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">

        <div className="bg-red-50 rounded-lg p-4">
          <p className="text-sm text-red-700">
            Critical errors
          </p>

          <p className="text-2xl font-bold text-red-700 mt-1">
            {errors.length}
          </p>
        </div>

        <div className="bg-amber-50 rounded-lg p-4">
          <p className="text-sm text-amber-700">
            Warnings
          </p>

          <p className="text-2xl font-bold text-amber-700 mt-1">
            {warnings.length}
          </p>
        </div>

      </div>

      {issues.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3">

          <CheckCircle2
            className="text-green-600 shrink-0"
            size={22}
          />

          <div>
            <p className="font-semibold text-green-800">
              Automated checks passed
            </p>

            <p className="text-sm text-green-700 mt-1">
              Compare all fields against the original
              invoice before approving.
            </p>
          </div>

        </div>
      ) : (
        <div className="space-y-3">

          {issues.map((issue, index) => {
            const critical =
              issue.severity === "error";

            const Icon = critical
              ? ShieldAlert
              : AlertTriangle;

            return (
              <div
                key={index}
                className={`border rounded-lg p-4 ${
                  critical
                    ? "bg-red-50 border-red-200 text-red-800"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >

                <div className="flex gap-3">

                  <Icon
                    size={20}
                    className="shrink-0"
                  />

                  <div>

                    <p className="text-xs font-bold uppercase">
                      {issue.field.replaceAll("_", " ")}
                    </p>

                    <p className="text-sm mt-1">
                      {issue.message}
                    </p>

                    {issue.expected != null && (
                      <p className="text-xs mt-2">
                        Expected: {issue.expected}
                      </p>
                    )}

                    {issue.actual != null && (
                      <p className="text-xs mt-1">
                        Actual: {issue.actual}
                      </p>
                    )}

                  </div>

                </div>

              </div>
            );
          })}

        </div>
      )}

    </section>
  );
}
