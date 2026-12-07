# Verification log

Eight synthetic scenarios were exercised by the developer and reported as passing. This records reported outcomes, not independently captured API responses or measured field-level accuracy.

| ID | Scenario | Expected outcome | Reported result |
|---|---|---|---|
| T01 | Clean CGST/SGST; subtotal 50000, tax 9000, total 59000 | Ready for review | Pass |
| T02 | Clean IGST; subtotal 10000, tax 1800, total 11800 | Ready for review | Pass |
| T03 | Printed total 10800 versus calculated 11800 | Blocked | Pass |
| T04 | Missing invoice number | Blocked | Pass |
| T05 | Exact duplicate of T01 | HTTP 409 | Pass |
| T06 | Same invoice identity, different PDF | Blocked | Pass |
| T07 | Blurry rotated scan | Inspect extraction and review warnings | Pass reported; actual extracted fields and warnings not recorded here |
| T08 | Similar invoice, different number | Needs review | Pass |

Additional scenario: a USD invoice was extracted successfully; unsupported currency was used to exercise blocking and manual flagging. The developer confirmed the flag and audit endpoints worked.

Frontend lint, production build and functional retesting were reported as passing. Backend pytest count/output has not been supplied.

## Evidence to complete before submission

For each fixture, record actual vendor, number, dates, line items, totals, validation status, discrepancies and any manual correction. Attach screenshots or API responses, especially for T07. Record actual pytest output and approval/audit evidence. Do not infer extraction accuracy from scenario pass counts. The fixtures are synthetic, not genuine supplier records.
