
import { Eye, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

import StatusBadge from "./StatusBadge";

import {
  formatCurrency,
  formatDate,
} from "../utils/formatters";

export default function InvoiceTable({
  invoices = [],
}) {
  const navigate = useNavigate();

  if (invoices.length === 0) {
    return (
      <div className="py-12 text-center">
        <FileText
          size={42}
          className="mx-auto text-slate-300 mb-3"
        />

        <p className="font-medium text-slate-600">
          No invoices found
        </p>

        <p className="text-sm text-slate-400 mt-1">
          Upload an invoice to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">

      <table className="w-full text-left text-sm">

        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">

          <tr>
            {[
              "Invoice",
              "Vendor",
              "Date",
              "Amount",
              "Status",
              "Action",
            ].map((heading) => (
              <th
                key={heading}
                className="px-5 py-4 font-medium whitespace-nowrap"
              >
                {heading}
              </th>
            ))}
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">

          {invoices.map((invoice) => (
            <tr
              key={invoice.id}
              className="hover:bg-slate-50 transition"
            >

              <td className="px-5 py-4">
                <p className="font-semibold text-slate-800">
                  {invoice.invoice_number || "Missing"}
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  #{invoice.id}
                </p>
              </td>

              <td className="px-5 py-4">
                {invoice.vendor_name || "Unknown"}
              </td>

              <td className="px-5 py-4 whitespace-nowrap">
                {formatDate(invoice.invoice_date)}
              </td>

              <td className="px-5 py-4 font-medium whitespace-nowrap">
                {formatCurrency(
                  invoice.grand_total,
                  invoice.currency
                )}
              </td>

              <td className="px-5 py-4">
                <StatusBadge status={invoice.status} />
              </td>

              <td className="px-5 py-4">
                <button
                  onClick={() =>
                    navigate(`/invoices/${invoice.id}`)
                  }
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                >
                  <Eye size={17} />
                  View
                </button>
              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}
