# Questions and assumptions

| Question for the council | Working assumption / decision |
|---|---|
| Which currencies, tax regimes and invoice formats are required? | Prototype supports INR and Indian GST only; confirm US requirements before rollout. |
| Which fields are mandatory and what rounding rules apply? | Vendor, invoice number, date, currency, subtotal and total are required; monetary tolerance is 0.01. |
| Are line prices tax-inclusive? How are discounts applied? | Simple tax-exclusive invoices; complex discount and tax cases need further work. |
| What constitutes a duplicate? Is historical payment data available? | Local upload history only; exact file and vendor/invoice identity matches are blocked, similar invoices flagged. |
| Who may correct, approve or override warnings? | A demo clerk confirms approval; no authenticated roles or override policy. |
| Can supplier documents be sent to an external AI provider? | Synthetic documents only until data-processing and retention requirements are agreed. |
| What retention and audit policies apply? | Structured records and review actions retained locally; original files not stored permanently. |
| Which payment system should be integrated? | No payment integration in this prototype. |
| What volumes, latency and availability are expected? | Small interactive demo; production load targets remain unknown. |
| How should illegible documents and supplier disputes be handled? | Flag for human investigation; never invent missing values. |

These are unanswered customer questions, not confirmed requirements. INR/GST was a deliberate prototype scope decision and would need adaptation for a US council.
