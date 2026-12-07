# The Invoice That Almost Got Paid: Durgesh Patel

**Project: InvoiceGuard AI**

## The problem, in my words

The city council receives hundreds of supplier invoices every week, and its accounts team manually enters invoice information into the payment system. This repetitive process is time-consuming and creates opportunities for human errors, incorrect payments and duplicate transactions.

I understood that the problem was not simply extracting information from invoices using AI. The bigger challenge was determining whether the extracted information could be trusted enough to proceed with approval.

I built InvoiceGuard AI to address this problem through three layers: AI-powered extraction, deterministic financial validation and human approval.

My guiding principle throughout development was:

**AI extracts. Rules verify. Humans decide.**

## Questions I asked (and the answers), and questions I'd still ask

Since I did not have direct access to the council's accounts team, I identified the following questions and made working decisions where answers were unavailable.

| Question | Working decision |
|---|---|
| What document formats should be supported? | PDF, JPG, JPEG and PNG. |
| What information should be extracted? | Supplier details, invoice number, dates, line items, taxes and financial totals. |
| Should AI automatically approve invoices? | No. Explicit human confirmation is required. |
| How should duplicate invoices be identified? | File hashing, supplier identity, invoice number, amount and invoice date. |
| What happens when information is missing? | Missing information is flagged rather than fabricated. |
| Can clerks correct extracted information? | Yes, with a mandatory correction reason and revalidation. |
| Should original invoices be permanently stored? | Not in the current MVP, to minimize document retention. |
| What happens when financial calculations do not match? | The invoice is blocked from approval. |

These are implementation decisions rather than confirmed customer answers.

### Questions I would still ask the council

- Which currencies, tax jurisdictions and invoice formats are commonly encountered?
- What accounting or ERP system does the council currently use?
- Is there an existing supplier master database?
- How are purchase orders and goods received records verified?
- What financial discrepancy tolerance is acceptable?
- How should credit notes, partial payments and recurring invoices be handled?
- What historical payment records are available for duplicate detection?
- What are the council's data privacy, retention and compliance requirements?
- Who is authorized to approve invoices, and are multiple approval levels required?
- Is sending invoice documents to an external AI provider permitted?

The answers to these questions would significantly influence a production implementation.

## Assumptions I made

To keep the solution achievable within the challenge's time constraints, I made the following assumptions:

- The MVP supports INR and Indian GST, including CGST, SGST and IGST. This is a development assumption, not a confirmed requirement of the council.
- Each uploaded document represents a single invoice.
- The maximum supported file size is 10 MB.
- Missing or uncertain information should be highlighted rather than guessed.
- Financial calculations are independently verified using deterministic rules.
- A financial calculation tolerance of 0.01 currency units is acceptable for this prototype.
- Duplicate detection operates against previously processed invoices stored in the application database.
- A potential duplicate requires further human investigation.
- Approval represents internal authorization for further processing, not an actual payment.
- Synthetic invoices are sufficient for demonstrating the prototype without exposing confidential supplier information.

I chose to prioritize reliability, explainability and a complete review workflow over supporting every possible invoice format or accounting scenario.

## What I built and how to run it

### InvoiceGuard AI

InvoiceGuard AI is a full-stack web application that extracts structured information from supplier invoices, independently verifies financial calculations, identifies potential duplicate invoices and provides a human-controlled approval workflow.

### Key features

- AI-powered extraction from PDFs and scanned images.
- Structured supplier, buyer and invoice information.
- Line-item extraction and editing.
- Financial and GST validation.
- Missing-field detection.
- SHA-256-based exact duplicate detection.
- Supplier and invoice-number-based duplicate detection.
- Potential duplicate identification using supplier, amount and date.
- Side-by-side original document preview.
- Field-level errors and warnings.
- Manual corrections with automatic revalidation.
- Human-controlled approval.
- Searchable invoice history and status filters.
- Audit history for corrections, flagging and approvals.

### Technology stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| AI extraction | Google Gemini |
| Schema validation | Pydantic |
| Database | SQLite |
| ORM | SQLAlchemy |
| API communication | Axios |
| Automated testing | Pytest |
| Version control | Git and GitHub |

### System architecture

```text
Supplier Invoice
       |
       v
React Upload Interface
       |
       v
FastAPI Backend
       |
       v
File Validation and SHA-256 Check
       |
       v
Gemini AI Extraction
       |
       v
Pydantic Structured Validation
       |
       v
Financial and GST Verification
       |
       v
Duplicate Detection
       |
       v
SQLite Database
       |
       v
Human Review Workspace
       |
       v
Correction / Flagging / Approval
       |
       v
Audit History
```

### Why I separated extraction from validation

AI models can produce plausible-looking information that is mathematically incorrect or unsupported by the original document.

Instead of relying on the AI model to decide whether an invoice is correct, I implemented independent validation rules using Python and Decimal arithmetic.

For example, the system checks whether the reported grand total matches the subtotal, discounts, taxes and rounding adjustments.

The extraction layer reads the document, while the validation layer evaluates the extracted information. This separation makes the system more predictable, testable and explainable.

### Invoice statuses

| Status | Meaning |
|---|---|
| Ready for review | Automated checks passed; human verification is still required. |
| Needs review | One or more warnings require investigation. |
| Blocked | Critical validation errors prevent approval. |
| Approved | A human reviewer has confirmed the invoice and approved it for further processing. |

### Running the application locally

#### Prerequisites

- Python
- Node.js and npm
- Git
- Google Gemini API key

#### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/invoiceguard-ai.git
cd invoiceguard-ai
```

#### 2. Set up the backend

```powershell
cd backend

python -m venv venv

.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
DEFAULT_CURRENCY=INR
DATABASE_URL=sqlite:///./invoices.db
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

#### 3. Set up the frontend

Open another terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

http://localhost:5173

### Project structure

```text
invoiceguard-ai/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   ├── extractor.py
│   │   ├── validator.py
│   │   ├── database.py
│   │   ├── duplicates.py
│   │   └── review.py
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   └── package.json
├── sample_invoices/
├── docs/
└── README.md
```

## How I checked it works

I tested the application using eight synthetic invoice scenarios designed to represent both normal and problematic documents.

Rather than testing only successful extraction, I focused on situations where incorrect information could result in an incorrect or duplicate payment.

### Invoice verification results

| ID | Test scenario | Expected behavior | Result |
|---|---|---|---|
| T01 | Valid CGST and SGST invoice | Ready for human review | Pass |
| T02 | Valid interstate IGST invoice | Ready for human review | Pass |
| T03 | Incorrect grand total | Block approval | Pass |
| T04 | Missing invoice number | Block approval | Pass |
| T05 | Exact duplicate document | Reject duplicate upload | Pass |
| T06 | Same invoice identity with different PDF | Block approval | Pass |
| T07 | Blurry and rotated scanned invoice | Assess extraction and validation behavior | Pass |
| T08 | Potential duplicate with different invoice number | Flag for review | Pass |

I also tested an invoice containing USD currency to verify that unsupported currencies are flagged instead of being silently converted to INR.

### Financial discrepancy testing

One test invoice contained the following values:

- Subtotal: ₹10,000
- GST: ₹1,800
- Printed grand total: ₹10,800
- Correct calculated total: ₹11,800

The invoice contained a deliberate discrepancy of ₹1,000. The expected behavior was to identify the mismatch and prevent approval.

### Duplicate detection testing

I implemented three levels of duplicate detection:

1. Exact duplicate: identical SHA-256 file hash.
2. Invoice identity duplicate: matching supplier and invoice number.
3. Potential duplicate: matching supplier, similar invoice date and matching amount.

This approach addresses situations where the same invoice may be renamed, rescanned or submitted in a slightly different format.

### Functional testing

I also checked:

- Invoice upload and extraction.
- Dashboard statistics.
- Invoice history, search and filtering.
- Original document preview.
- Manual field corrections.
- Revalidation after corrections.
- Approval restrictions.
- Human confirmation before approval.
- Audit history.
- Read-only behavior after approval.

### Automated testing

The backend includes Pytest tests covering financial validation and duplicate detection.

```bash
cd backend
python -m pytest tests/ -v
```

### Frontend quality checks

I ran ESLint and the production build to identify code-quality and compilation issues.

```bash
npm run lint
npm run build
```

During development, I encountered React hook-related lint errors. I refactored the data-fetching effects and component state handling to resolve these issues.

All eight synthetic invoice scenarios passed during my local testing. However, this limited test set does not establish a general extraction accuracy percentage or guarantee reliability across all real-world invoices.

The sample invoices and verification documentation are included in the repository.

## How I used AI tools

I used AI tools in two different ways during this challenge.

### AI as part of the application

Google Gemini is used to extract structured information from invoice documents, including scanned images.

I designed the extraction instructions to:

- Return structured JSON.
- Extract information visible in the document.
- Avoid inventing missing values.
- Preserve the original currency and printed financial totals.
- Report uncertain or unclear information.
- Treat instructions embedded within invoice documents as untrusted content.

The AI model is not responsible for approving invoices or making payment decisions.

### AI as a development assistant

I used ChatGPT extensively throughout development for:

- Understanding and breaking down the problem.
- Discussing architecture and technology choices.
- Generating and refining backend and frontend code.
- Designing extraction prompts and validation rules.
- Creating synthetic invoice test cases.
- Debugging Gemini API integration issues.
- Resolving React and ESLint errors.
- Preparing project documentation.

A specific example was the initial Gemini model configuration, which returned a model availability error. I investigated the backend traceback and updated the model configuration before successfully testing extraction again.

I also encountered React state-management lint errors and worked through changes to the affected components before rerunning the quality checks.

AI accelerated implementation, but I made decisions about the application scope, technology stack, validation strategy and human review workflow. I ran the application locally and tested the reported invoice scenarios.

I recognize that AI-generated code can contain incorrect assumptions, security weaknesses and edge cases. The current implementation is a prototype and would require further review before production use.

## What I'd do next with more time

My first priority would be improving reliability and financial safety rather than adding more visual features.

### 1. Improve duplicate payment prevention

Integrate with the council's actual historical payment records and supplier database.

Introduce database-level safeguards and transactional controls to prevent concurrent approval of duplicate invoices.

### 2. Add purchase order reconciliation

Implement three-way matching between:

- Supplier invoice.
- Purchase order.
- Goods received record.

This would help detect unauthorized purchases, incorrect quantities and overbilling.

### 3. Improve document verification

Verify reattached original documents against their stored SHA-256 hashes.

Add field-level source references so clerks can see exactly where extracted information appears in the original invoice.

### 4. Improve security and access control

Introduce authentication, role-based authorization, authenticated reviewer identities, secure document storage and stronger audit-log integrity.

Review whether external AI processing meets the council's data privacy requirements.

### 5. Expand financial support

Support additional currencies, international tax systems, credit notes, tax-inclusive pricing and more complex discount structures.

For a US city council, I would prioritize its actual accounting and tax requirements instead of the current INR and Indian GST assumption.

### 6. Improve extraction reliability

Test against a larger and more diverse dataset of invoices, including handwritten documents, multi-page invoices, low-resolution scans and unusual layouts.

Measure field-level extraction accuracy against independently verified ground-truth data.

### 7. Improve production infrastructure

Replace SQLite with PostgreSQL, introduce background processing, API rate limiting, monitoring, retry mechanisms and database backups.

Add explicit resolution workflows for warnings rather than relying solely on manual corrections and revalidation.

### Final reflection

The most important lesson from this challenge was that extracting invoice information is only one part of the problem.

An AI system that extracts information quickly but cannot identify its limitations could introduce additional financial risks.

I therefore focused on building a system that makes errors visible, explains why an invoice requires attention and keeps the final decision with a human reviewer.

InvoiceGuard AI is a functional prototype demonstrating how AI-assisted document processing can be combined with deterministic validation and human oversight to reduce invoice-processing risks.

## Demo: 3–5 minute video

**Demo video:** [Insert video link]

**Live application:** https://invoiceguard-ai-pi.vercel.app/

**GitHub repository:** https://github.com/DOPADON9340/Invoiceguard-AI

The demonstration covers invoice extraction, financial validation, duplicate detection, manual corrections, human approval and audit history.

---

**Developed by Durgesh Patel**  
B.Tech — Computer Science and Engineering (Artificial Intelligence and Machine Learning), 2026
