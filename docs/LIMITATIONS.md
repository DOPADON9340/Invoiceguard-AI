# Known limitations

- INR and Indian GST only; US council tax and currency requirements remain unconfirmed.
- AI may misread or omit fields; passing arithmetic checks does not prove authenticity or extraction accuracy.
- GSTIN checks are format-based, not registration or checksum verification. Complex tax and discount cases are not fully supported.
- Duplicate detection uses local records, not actual payment history; similar invoices can be legitimate. Concurrent uploads and approvals need transactional safeguards. Duplicate records may also obstruct reapproval of an original record.
- No authenticated clerk identity, role-based access or tamper-proof audit trail. Manual warnings may be cleared by correction without a dedicated resolution workflow.
- Reattached original files are not hash-verified; the UI confirmation is not proof of document identity.
- SQLite persistence depends on hosting storage; ephemeral hosting can lose history. Use durable storage and backups for production.
- External AI processing requires customer approval, access controls and a retention policy. Public demo should use synthetic data only and enforce quotas/access restrictions before real use.
- No payment execution, purchase-order matching or supplier registry integration.
- Synthetic tests do not establish real-world extraction accuracy or production reliability.
