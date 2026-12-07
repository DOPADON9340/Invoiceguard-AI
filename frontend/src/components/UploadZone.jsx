
import { useRef, useState } from "react";
import {
  CloudUpload,
  LoaderCircle,
  AlertTriangle,
  FileText,
} from "lucide-react";

import { uploadInvoice } from "../api/invoiceApi";

export default function UploadZone({ onSuccess }) {
  const inputRef = useRef(null);

  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [duplicateId, setDuplicateId] = useState(null);
  const [filename, setFilename] = useState("");

  const handleFile = async (file) => {
    if (!file || loading) return;

    setError("");
    setDuplicateId(null);

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG and PNG files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size cannot exceed 10 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    setFilename(file.name);
    setLoading(true);

    try {
      const result = await uploadInvoice(file);

      onSuccess(result, file);

    } catch (err) {
      const detail = err.response?.data?.detail;

      if (err.response?.status === 409) {
        setError(
          detail?.message ||
          "Duplicate invoice detected."
        );

        setDuplicateId(
          detail?.existing_invoice_id ?? null
        );
      } else {
        setError(
          typeof detail === "string"
            ? detail
            : "Invoice processing failed. Please try again."
        );
      }

    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition ${
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-slate-50"
        }`}
      >

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          disabled={loading}
          onChange={(event) =>
            handleFile(event.target.files[0])
          }
        />

        {loading ? (
          <div className="flex flex-col items-center">

            <LoaderCircle
              size={48}
              className="animate-spin text-blue-600 mb-4"
            />

            <h3 className="text-lg font-semibold">
              Processing invoice...
            </h3>

            <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
              <FileText size={16} />
              {filename}
            </div>

            <p className="text-sm text-slate-500 mt-3">
              Extracting fields, verifying totals
              and checking duplicates.
            </p>

          </div>
        ) : (
          <div className="flex flex-col items-center">

            <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl mb-4">
              <CloudUpload size={36} />
            </div>

            <h3 className="text-lg font-semibold text-slate-800">
              Upload an invoice
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Drag and drop your invoice here
            </p>

            <p className="text-xs text-slate-400 mt-1">
              PDF, JPG or PNG · Maximum 10 MB
            </p>

            <button
              onClick={() => inputRef.current?.click()}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-sm font-medium"
            >
              Browse Files
            </button>

          </div>
        )}

      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4"
        >
          <AlertTriangle
            size={20}
            className="shrink-0"
          />

          <div>
            <p className="font-semibold text-sm">
              Upload unsuccessful
            </p>

            <p className="text-sm mt-1">
              {error}
            </p>

            {duplicateId !== null && (
              <p className="text-sm mt-2">
                Existing invoice record #{duplicateId}.
                Check Invoice History before proceeding.
              </p>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
