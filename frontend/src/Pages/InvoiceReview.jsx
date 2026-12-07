
import { useEffect, useState } from "react";

import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  Save,
  CheckCircle2,
  Flag,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import {
  getInvoice,
  updateInvoice,
  approveInvoice,
  flagInvoice,
  getAuditHistory,
} from "../api/invoiceApi";

import StatusBadge from "../components/StatusBadge";
import DocumentPreview from "../components/DocumentPreview";
import ValidationPanel from "../components/ValidationPanel";
import AuditTimeline from "../components/AuditTimeline";
import InvoiceFields from "../components/InvoiceFields";
import LineItemsEditor from "../components/LineItemsEditor";

import {
  formatCurrency,
} from "../utils/formatters";

function InvoiceReviewContent() {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const [data, setData] = useState(null);
  const [invoice, setInvoice] = useState(null);

  const [originalFile, setOriginalFile] = useState(
    location.state?.originalFile || null
  );

  const [logs, setLogs] = useState([]);
  const [auditError, setAuditError] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dirty, setDirty] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [correctionReason, setCorrectionReason] =
    useState("");

  const [flagReason, setFlagReason] = useState("");

  const loadInvoice = async () => {
    const result = await getInvoice(id);

    setData(result);
    setInvoice(result.invoice);
    setDirty(false);
    setConfirmed(false);

    try {
      setLogs(await getAuditHistory(id));
      setAuditError("");
    } catch {
      setAuditError("Unable to load audit history.");
    }
  };

  useEffect(() => {
  let active = true;

  const fetchInvoice = async () => {
    try {
      const result = await getInvoice(id);

      if (!active) return;

      setData(result);
      setInvoice(result.invoice);
      setDirty(false);
      setConfirmed(false);

      try {
        const auditLogs = await getAuditHistory(id);

        if (active) {
          setLogs(auditLogs);
          setAuditError("");
        }
      } catch {
        if (active) {
          setAuditError(
            "Unable to load audit history."
          );
        }
      }
    } catch {
      if (active) {
        setError(
          "Unable to load invoice details."
        );
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  fetchInvoice();

  return () => {
    active = false;
  };
}, [id]);

  const handleFieldChange = (field, value) => {
    setInvoice((previous) => ({
      ...previous,
      [field]: value,
    }));

    setDirty(true);
    setConfirmed(false);
    setSuccess("");
  };

  const handleItemsChange = (items) => {
    handleFieldChange("line_items", items);
  };

  const handleError = (err) => {
    const detail = err.response?.data?.detail;

    setError(
      typeof detail === "string"
        ? detail
        : detail?.message ||
          "Operation failed. Check the invoice and try again."
    );
  };

  const handleSave = async () => {
    if (correctionReason.trim().length < 5) {
      setError("Enter a correction reason of at least 5 characters.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await updateInvoice(
        id,
        invoice,
        correctionReason.trim()
      );

      await loadInvoice();

      setCorrectionReason("");
      setSuccess("Invoice saved and revalidated.");

    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = async () => {
    if (
      !confirmed ||
      dirty ||
      !originalFile ||
      data.status !== "ready_for_review"
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await approveInvoice(id);
      await loadInvoice();

      setSuccess(
        "Invoice approved for further processing. No payment initiated."
      );

    } catch (err) {
      handleError(err);

      if (err.response?.status === 409) {
        await loadInvoice().catch(() => {});
      }

    } finally {
      setBusy(false);
    }
  };

  const handleFlag = async () => {
    if (flagReason.trim().length < 5) {
      setError("Enter a review reason of at least 5 characters.");
      return;
    }

    if (dirty) {
      setError("Save your corrections before flagging.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await flagInvoice(id, flagReason.trim());
      await loadInvoice();

      setFlagReason("");
      setSuccess("Invoice flagged for manual review.");

    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="p-20 text-center">

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600 mx-auto"
        />

        <p className="mt-4 text-slate-500">
          Loading invoice...
        </p>

      </div>
    );
  }

  if (!data || !invoice) {
    return (
      <div className="p-8">
        <button
          onClick={() => navigate("/invoices")}
          className="text-blue-600 mb-5"
        >
          Back to invoices
        </button>

        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  const approved = data.status === "approved";

  const canApprove =
    data.status === "ready_for_review" &&
    confirmed &&
    !dirty &&
    !!originalFile &&
    !busy;

  return (
    <div className="p-6 xl:p-8 space-y-6">

      <button
        onClick={() => {
          if (
            !dirty ||
            window.confirm(
              "Discard unsaved corrections?"
            )
          ) {
            navigate("/invoices");
          }
        }}
        className="flex items-center gap-2 text-blue-600 text-sm font-medium"
      >
        <ArrowLeft size={18} />
        Back to Invoices
      </button>

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Invoice Review #{id}
          </h1>

          <p className="text-slate-500 text-sm mt-2">
            {invoice.invoice_number || "Missing invoice number"}
            {" · "}
            {invoice.vendor_name || "Unknown vendor"}
          </p>

        </div>

        <StatusBadge status={data.status} />

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {[
          ["Subtotal", invoice.subtotal],
          ["Total Tax", invoice.total_tax],
          ["Grand Total", invoice.grand_total],
        ].map(([label, amount]) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-xl p-5"
          >

            <p className="text-sm text-slate-500">
              {label}
            </p>

            <p className="text-2xl font-bold mt-2">
              {formatCurrency(amount, invoice.currency)}
            </p>

          </div>
        ))}

      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4"
        >
          {success}
        </div>
      )}

      {dirty && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-amber-800">

          <AlertTriangle size={20} />

          <p className="text-sm">
            Unsaved corrections. Validation results refer
            to the last saved invoice. Save and revalidate
            before approval.
          </p>

        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

        <div className="space-y-6">

          <DocumentPreview
            file={originalFile}
            onFileChange={(file) => {
              setOriginalFile(file);
              setConfirmed(false);
            }}
          />

          <ValidationPanel
            validation={data.validation}
          />

        </div>

        <div className="space-y-6">

          <InvoiceFields
            invoice={invoice}
            onChange={handleFieldChange}
            issues={data.validation?.issues || []}
            disabled={approved || busy}
          />

        </div>

      </div>

      <LineItemsEditor
        items={invoice.line_items || []}
        onChange={handleItemsChange}
        disabled={approved || busy}
        issues={data.validation?.issues || []}
      />

      {!approved && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">

          <h2 className="font-semibold text-lg">
            Clerk Review & Approval
          </h2>

          <div>

            <label className="text-sm font-medium">
              Correction reason
            </label>

            <textarea
              value={correctionReason}
              disabled={busy}
              maxLength={500}
              onChange={(event) =>
                setCorrectionReason(event.target.value)
              }
              placeholder="Explain what you corrected and why..."
              className="w-full border border-slate-200 rounded-lg p-3 mt-2 text-sm"
              rows={3}
            />

            <button
              onClick={handleSave}
              disabled={
                busy ||
                !dirty ||
                correctionReason.trim().length < 5
              }
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg mt-3 text-sm font-medium disabled:opacity-40"
            >
              <Save size={17} />
              Save & Revalidate
            </button>

          </div>

          <div className="border-t border-slate-200 pt-5">

            <label className="text-sm font-medium">
              Manual review reason
            </label>

            <textarea
              value={flagReason}
              disabled={busy}
              maxLength={500}
              onChange={(event) =>
                setFlagReason(event.target.value)
              }
              placeholder="Explain why this invoice needs further investigation..."
              className="w-full border border-slate-200 rounded-lg p-3 mt-2 text-sm"
              rows={2}
            />

            <button
              onClick={handleFlag}
              disabled={
                busy ||
                dirty ||
                flagReason.trim().length < 5
              }
              className="flex items-center gap-2 border border-amber-300 text-amber-700 bg-amber-50 px-5 py-3 rounded-lg mt-3 text-sm font-medium disabled:opacity-40"
            >
              <Flag size={17} />
              Flag for Review
            </button>

          </div>

          <div className="border-t border-slate-200 pt-5">

            <label className="flex items-start gap-3 text-sm text-slate-700">

              <input
                type="checkbox"
                checked={confirmed}
                disabled={
                  busy ||
                  dirty ||
                  !originalFile ||
                  data.status !== "ready_for_review"
                }
                onChange={(event) =>
                  setConfirmed(event.target.checked)
                }
                className="w-5 h-5 mt-0.5"
              />

              <span>
                I have compared the extracted fields
                against the original invoice and
                verified the financial information.
              </span>

            </label>

            <button
              onClick={handleApprove}
              disabled={!canApprove}
              className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg mt-5 text-sm font-medium disabled:opacity-40"
            >
              <CheckCircle2 size={18} />
              Approve Invoice
            </button>

            <p className="text-xs text-slate-500 mt-3">
              Approval requires successful validation,
              a saved invoice, original document preview
              and explicit human confirmation.
              No payment will be initiated.
            </p>

          </div>

        </section>
      )}

      {approved && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-green-800 flex gap-3">

          <CheckCircle2 size={24} />

          <div>
            <p className="font-semibold">
              Invoice Approved
            </p>

            <p className="text-sm mt-1">
              This invoice is locked against further editing.
            </p>
          </div>

        </div>
      )}

      {auditError && (
        <p className="text-sm text-red-600">
          {auditError}
        </p>
      )}

      <AuditTimeline logs={logs} />

    </div>
  );
}


export default function InvoiceReview() {
  const { id } = useParams();

  return <InvoiceReviewContent key={id} />;
}