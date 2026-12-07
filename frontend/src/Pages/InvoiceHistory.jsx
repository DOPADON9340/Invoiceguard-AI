
import { useEffect, useState } from "react";
import { Search, RefreshCw } from "lucide-react";

import { getInvoices } from "../api/invoiceApi";
import InvoiceTable from "../components/InvoiceTable";

export default function InvoiceHistory() {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInvoices = async () => {
    setLoading(true);
    setError("");

    try {
      setInvoices(await getInvoices());
    } catch {
      setError("Unable to load invoice history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let active = true;

  getInvoices()
    .then((data) => {
      if (active) {
        setInvoices(data);
      }
    })
    .catch(() => {
      if (active) {
        setError("Unable to load invoice history.");
      }
    })
    .finally(() => {
      if (active) {
        setLoading(false);
      }
    });

  return () => {
    active = false;
  };
}, []);

  const filtered = invoices.filter((invoice) => {
    const query = search.trim().toLowerCase();

    const searchable = [
      invoice.vendor_name,
      invoice.invoice_number,
      invoice.filename,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      searchable.includes(query) &&
      (status === "all" || invoice.status === status)
    );
  });

  return (
    <div className="p-8 space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Invoice History
        </h1>

        <p className="text-sm text-slate-500 mt-2">
          Search and review previously processed invoices.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center gap-4">

        <div className="relative flex-1 min-w-48">

          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search vendor or invoice number..."
            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm"
          />

        </div>

        <select
          value={status}
          onChange={(event) =>
            setStatus(event.target.value)
          }
          className="border border-slate-200 rounded-lg px-4 py-2.5 text-sm bg-white"
        >
          <option value="all">All statuses</option>
          <option value="approved">Approved</option>
          <option value="ready_for_review">
            Ready for review
          </option>
          <option value="needs_review">
            Needs review
          </option>
          <option value="blocked">Blocked</option>
          <option value="pending_review">
            Pending review
          </option>
        </select>

        <button
          onClick={loadInvoices}
          disabled={loading}
          className="border border-slate-200 rounded-lg p-3 hover:bg-slate-50"
          aria-label="Refresh invoices"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <div className="p-5 border-b border-slate-200">
          <h2 className="font-semibold">
            {loading || error ? "Invoices" : `${filtered.length} invoices`}
          </h2>
        </div>

        {error ? (
          <p className="p-6 text-red-600">
            {error}
          </p>
        ) : loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading invoices...
          </p>
        ) : (
          <InvoiceTable invoices={filtered} />
        )}

      </div>

    </div>
  );
}
