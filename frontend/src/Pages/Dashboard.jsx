
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Files,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  Info,
} from "lucide-react";

import { getInvoices } from "../api/invoiceApi";

import StatCard from "../components/StatCard";
import UploadZone from "../components/UploadZone";
import InvoiceTable from "../components/InvoiceTable";

export default function Dashboard() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInvoices = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch {
      setError(
        "Unable to connect to the backend. Check whether FastAPI is running."
      );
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
        setError(
          "Unable to connect to the backend. Check whether FastAPI is running."
        );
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

  const stats = {
    total: invoices.length,

    approved: invoices.filter(
      (invoice) => invoice.status === "approved"
    ).length,

    review: invoices.filter(
      (invoice) =>
        invoice.status === "needs_review" ||
        invoice.status === "ready_for_review" ||
        invoice.status === "pending_review"
    ).length,

    blocked: invoices.filter(
      (invoice) => invoice.status === "blocked"
    ).length,
  };

  const handleUploadSuccess = (result, file) => {
    navigate(`/invoices/${result.invoice_id}`, {
      state: {
        extractionResult: result,
        originalFile: file,
      },
    });
  };

  return (
    <div className="p-8 space-y-7">

      <div className="flex justify-between items-center">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Invoice Dashboard
          </h1>

          <p className="text-slate-500 mt-2 text-sm">
            Extract, verify and review supplier invoices.
          </p>
        </div>

        <button
          onClick={loadInvoices}
          disabled={loading}
          className="flex items-center gap-2 border border-slate-200 bg-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Invoices"
          value={loading || error ? "—" : stats.total}
          icon={Files}
          color="blue"
          description="All processed invoices"
        />

        <StatCard
          title="Approved"
          value={loading || error ? "—" : stats.approved}
          icon={CheckCircle2}
          color="green"
          description="Human-approved invoices"
        />

        <StatCard
          title="Awaiting Review"
          value={loading || error ? "—" : stats.review}
          icon={Clock}
          color="amber"
          description="Requires clerk attention"
        />

        <StatCard
          title="Blocked"
          value={loading || error ? "—" : stats.blocked}
          icon={ShieldAlert}
          color="red"
          description="Critical issues detected"
        />

      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">

        <Info
          size={20}
          className="text-blue-600 shrink-0"
        />

        <div>
          <p className="text-sm font-semibold text-blue-800">
            AI-assisted, human-controlled
          </p>

          <p className="text-sm text-blue-700 mt-1">
            Always compare extracted information
            with the original invoice before approval.
            Approval does not initiate payment.
          </p>
        </div>

      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

        <h2 className="text-lg font-semibold mb-1">
          Process New Invoice
        </h2>

        <p className="text-sm text-slate-500 mb-5">
          Upload a synthetic supplier invoice for
          AI extraction and financial verification.
        </p>

        <UploadZone
          onSuccess={handleUploadSuccess}
        />

        <p className="text-xs text-slate-400 mt-4">
          Demo supports INR invoices and Indian GST.
          Documents are sent to an external AI service.
          Do not upload confidential invoices.
        </p>

      </section>

      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

        <div className="flex justify-between items-center p-6">

          <div>
            <h2 className="text-lg font-semibold">
              Recent Invoices
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Latest processed supplier invoices
            </p>
          </div>

          <button
            onClick={() => navigate("/invoices")}
            className="flex items-center gap-2 text-sm text-blue-600 font-medium"
          >
            View all
            <ArrowRight size={16} />
          </button>

        </div>

        {error ? (
          <div className="p-6 text-red-600 text-sm">
            {error}
          </div>
        ) : loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading invoices...
          </div>
        ) : (
          <InvoiceTable
            invoices={invoices.slice(0, 5)}
          />
        )}

      </section>

    </div>
  );
}
