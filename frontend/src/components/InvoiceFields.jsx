
const sections = [
  {
    title: "Supplier Information",
    fields: [
      ["vendor_name", "Vendor Name"],
      ["vendor_gstin", "Vendor GSTIN"],
      ["vendor_address", "Vendor Address"],
    ],
  },
  {
    title: "Buyer Information",
    fields: [
      ["buyer_name", "Buyer Name"],
      ["buyer_gstin", "Buyer GSTIN"],
      ["buyer_address", "Buyer Address"],
    ],
  },
  {
    title: "Invoice Information",
    fields: [
      ["invoice_number", "Invoice Number"],
      ["purchase_order_number", "Purchase Order"],
      ["invoice_date", "Invoice Date", "date"],
      ["due_date", "Due Date", "date"],
      ["currency", "Currency"],
    ],
  },
  {
    title: "Financial Summary",
    fields: [
      ["subtotal", "Subtotal", "number"],
      ["discount", "Discount", "number"],
      ["cgst", "CGST", "number"],
      ["sgst", "SGST", "number"],
      ["igst", "IGST", "number"],
      ["total_tax", "Total Tax", "number"],
      ["round_off", "Round Off", "number"],
      ["grand_total", "Grand Total", "number"],
    ],
  },
];

export default function InvoiceFields({
  invoice,
  onChange,
  issues = [],
  disabled = false,
}) {
  const getFieldStyle = (field) => {
    const matches = issues.filter(
      (issue) => issue.field === field
    );

    if (
      matches.some(
        (issue) => issue.severity === "error"
      )
    ) {
      return "border-red-400 bg-red-50";
    }

    if (matches.length) {
      return "border-amber-400 bg-amber-50";
    }

    return "border-slate-200 bg-white";
  };

  return (
    <div className="space-y-5">

      {sections.map((section) => (
        <section
          key={section.title}
          className="bg-white border border-slate-200 rounded-xl p-5"
        >

          <h2 className="font-semibold text-lg mb-5">
            {section.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {section.fields
              .filter(([field]) => field in invoice)
              .map(([field, label, type]) => (
                <div key={field}>

                  <label
                    htmlFor={field}
                    className="block text-sm font-medium text-slate-600 mb-2"
                  >
                    {label}
                  </label>

                  <input
                    id={field}
                    type={type || "text"}
                    step={
                      type === "number"
                        ? "any"
                        : undefined
                    }
                    value={invoice[field] ?? ""}
                    disabled={disabled}
                    onChange={(event) =>
                      onChange(
                        field,
                        event.target.value === ""
                          ? null
                          : event.target.value
                      )
                    }
                    className={`w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-100 ${getFieldStyle(
                      field
                    )}`}
                  />

                  {issues
                    .filter(
                      (issue) => issue.field === field
                    )
                    .map((issue, index) => (
                      <p
                        key={index}
                        className={`text-xs mt-1 ${
                          issue.severity === "error"
                            ? "text-red-600"
                            : "text-amber-700"
                        }`}
                      >
                        {issue.message}
                      </p>
                    ))}

                </div>
              ))}

          </div>

        </section>
      ))}

    </div>
  );
}
