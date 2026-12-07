
import { useEffect, useState } from "react";
import {
  FileText,
  Upload,
  ExternalLink,
} from "lucide-react";

export default function DocumentPreview({
  file,
  onFileChange,
}) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
  if (!file) return;

const url = URL.createObjectURL(file);

  // Synchronize the preview with the browser's object URL.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setPreviewUrl(url);

  return () => {
    URL.revokeObjectURL(url);
  };
}, [file]);

  const handleFile = (event) => {
    const selected = event.target.files[0];

    if (!selected) return;

    setError("");

    if (
      ![
        "application/pdf",
        "image/jpeg",
        "image/png",
      ].includes(selected.type)
    ) {
      setError("Only PDF, JPG and PNG are supported.");
      return;
    }

    if (
      selected.size === 0 ||
      selected.size > 10 * 1024 * 1024
    ) {
      setError("Select a non-empty file under 10 MB.");
      return;
    }

    onFileChange(selected);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

      <div className="p-5 border-b border-slate-200 flex items-center justify-between">

        <div className="flex items-center gap-2">
          <FileText
            size={20}
            className="text-blue-600"
          />

          <h2 className="font-semibold">
            Original Document
          </h2>
        </div>

        {file && previewUrl && (
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600"
            aria-label="Open original document"
          >
            <ExternalLink size={18} />
          </a>
        )}

      </div>

      {file && previewUrl ? (
        <div className="bg-slate-100">

          <div className="px-4 py-3 text-xs text-slate-600 border-b">
            {file.name}
          </div>

          {file.type === "application/pdf" ? (
            <iframe
              src={previewUrl}
              title="Original invoice PDF"
              className="w-full h-[700px]"
            />
          ) : (
            <img
              src={previewUrl}
              alt="Original supplier invoice"
              className="w-full object-contain max-h-[700px]"
            />
          )}

        </div>
      ) : (
        <div className="p-12 text-center">

          <FileText
            size={48}
            className="mx-auto text-slate-300 mb-4"
          />

          <h3 className="font-semibold">
            Original document unavailable
          </h3>

          <p className="text-sm text-slate-500 mt-2">
            Reattach the original invoice to compare
            it with the extracted information.
          </p>

        </div>
      )}

      <div className="p-4 border-t border-slate-200">

        <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-blue-600 font-medium">

          <Upload size={16} />

          {file ? "Replace preview" : "Attach original invoice"}

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={handleFile}
          />

        </label>

        {error && (
          <p className="text-sm text-red-600 mt-2">
            {error}
          </p>
        )}

        <p className="text-xs text-slate-500 mt-2">
          Reattached documents are previewed locally.
          Their identity is not automatically verified.
        </p>

      </div>

    </section>
  );
}
