
import { Plus, Trash2 } from "lucide-react";

const fields = [
  ["description", "Description"],
  ["quantity", "Qty"],
  ["unit_price", "Unit Price"],
  ["discount", "Discount"],
  ["tax_rate", "GST %"],
  ["amount", "Amount"],
];

export default function LineItemsEditor({
  items = [],
  onChange,
  disabled = false,
  issues = [],
}) {
  const updateItem = (index, field, value) => {
    onChange(
      items.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value === "" ? null : value,
            }
          : item
      )
    );
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        description: "",
        quantity: null,
        unit_price: null,
        discount: null,
        tax_rate: null,
        amount: null,
      },
    ]);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5">

      <div className="flex items-center justify-between mb-5">

        <h2 className="font-semibold text-lg">
          Line Items
        </h2>

        {!disabled && (
          <button
            onClick={addItem}
            className="flex items-center gap-2 text-blue-600 text-sm font-medium"
          >
            <Plus size={17} />
            Add Item
          </button>
        )}

      </div>

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead>
            <tr className="text-left text-slate-500">

              {fields.map(([field, label]) => (
                <th
                  key={field}
                  className="p-2 font-medium whitespace-nowrap"
                >
                  {label}
                </th>
              ))}

              {!disabled && <th />}

            </tr>
          </thead>

          <tbody>

            {items.map((item, index) => (
              <tr key={index}>

                {fields.map(([field, label]) => {
                  const hasError = issues.some(
                    (issue) =>
                      issue.field ===
                        `line_items[${index}].${field}` &&
                      issue.severity === "error"
                  );

                  return (
                    <td key={field} className="p-1">

                      <input
                        aria-label={`${label}, item ${index + 1}`}
                        type={
                          field === "description"
                            ? "text"
                            : "number"
                        }
                        step="any"
                        disabled={disabled}
                        value={item[field] ?? ""}
                        onChange={(event) =>
                          updateItem(
                            index,
                            field,
                            event.target.value
                          )
                        }
                        className={`border rounded-md p-2 text-sm ${
                          field === "description"
                            ? "w-40"
                            : "w-24"
                        } ${
                          hasError
                            ? "border-red-400 bg-red-50"
                            : "border-slate-200"
                        }`}
                      />

                    </td>
                  );
                })}

                {!disabled && (
                  <td>
                    <button
                      aria-label={`Remove item ${index + 1}`}
                      onClick={() =>
                        onChange(
                          items.filter(
                            (_, i) => i !== index
                          )
                        )
                      }
                      className="text-red-500 p-2"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                )}

              </tr>
            ))}

          </tbody>

        </table>

      </div>

      {items.length === 0 && (
        <p className="text-sm text-slate-500 mt-4">
          No line items extracted.
        </p>
      )}

      <p className="text-xs text-slate-500 mt-4">
        Enter values as printed on the original invoice.
        Financial calculations are independently verified
        by the backend.
      </p>

    </section>
  );
}
