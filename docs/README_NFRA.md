# NFRA Financial Compliance System

**Automated financial document analysis with regulatory compliance checking.**

Analyzes financial documents (annual reports, financial statements) to extract data, assess compliance, and calculate financial health metrics.

---

## 🎯 What It Does

```
Upload PDF → Extract Financial Data → Check Compliance → Get Health Score
     🔼              🔼                    🔼                  🔼
   Your PDF      Automatic Analysis    Regulatory Checks   Insights & Reports
```

**In One Sentence:** AI-powered system that reads financial documents and tells you if the company is healthy and follows regulations.

---

## ✨ Key Features

### 📄 Document Processing
- **OCR Technology:** Reads text from any PDF (even scanned documents)
- **Smart Segmentation:** Identifies financial statements (Balance Sheet, Income Statement, etc.)
- **Table Extraction:** Automatically extracts financial tables and data

### 💰 Financial Analysis
- **Health Scoring:** 0-100% score of company's financial health
- **Key Metrics:** Calculates profitability, liquidity, solvency ratios
- **Trend Analysis:** Shows year-over-year growth and patterns

### ✅ Compliance Checking
- **IndAS:** Indian Accounting Standards compliance
- **SEBI:** Securities regulation verification
- **RBI:** Banking/liquidity requirements
- **BRSR:** Sustainability reporting checks

### 🤖 AI Q&A
- Ask questions about the document
- Get instant answers with cited sources
- Semantic understanding of financial context

---

## 🚀 Quick Start (3 Steps)

### 1️⃣ Start System
```bash
cd /Users/ath1614/YellowSense/IDP2/frontend && npm run dev
```

### 2️⃣ Open Dashboard
**http://localhost:3000/dashboard**

### 3️⃣ Upload PDF
- Click "Choose File"
- Select `sample_financial_report.pdf`
- Click "Upload & Process"
- Results appear in 60-90 seconds

---

## 📊 What You'll See

### Health Metrics
```
Revenue:        ₹450.5 Crore (↑15% YoY)
Net Profit:     ₹78.45 Crore (↑12% YoY)
Health Score:   83.33% ✓ Excellent
Compliance:     40% (Generally Compliant)
```

### Financial Analysis
```
Profitability (30%):
├─ Gross Margin:    48.3% ✓
├─ Net Margin:      17.41% ✓
├─ ROE:             21% ✓

Liquidity (25%):
├─ Current Ratio:   2.0x ✓
├─ Quick Ratio:     1.8x ✓

Solvency (25%):
├─ Debt-to-Equity:  1.0 ✓
├─ Interest Cover:  11.1x ✓

Efficiency (20%):
├─ Asset Turnover:  0.36x
├─ ROA:             6.3% ✓
```

### Compliance Status
```
✓ IndAS:  Compliant (4/4 rules passed)
✓ SEBI:   Compliant (5/5 rules passed)
✓ RBI:    Compliant (3/3 rules passed)
? BRSR:   Unable to Verify (3 of 9 items)

Overall: 40% Compliance Score
```

---

## 📁 Project Structure

```
IDP2/ (Clean & Modular)
│
├── 📋 DOCUMENTATION (START HERE)
│   ├── docs/PROJECT_FLOW.md        📖 Complete pipeline explanation
│   ├── docs/QUICKSTART.md          ⚡ 5-minute setup guide
│   ├── docs/COMMANDS.md            🔧 All runnable commands
│   ├── docs/API_REFERENCE.md       💻 API endpoints
│   └── README.md                   📄 This file
│
├── 🎮 FRONTEND (Web Interface - Port 3000)
│   └── frontend/
│       ├── pages/dashboard.js      → Upload & monitor
│       ├── pages/result/[jobId].js → View results
│       └── api/process.js          → Backend integration
│
├── ⚙️ BACKEND (Python Pipeline - 8 Steps)
│   ├── nfra/nfra_pipeline.py       → Main orchestrator
│   ├── nfra/ocr_service.py         → Step 1: Extract text
│   ├── nfra/document_segmenter.py  → Step 2: Find sections
│   ├── nfra/table_extractor.py     → Step 3: Extract tables
│   ├── nfra/compliance_engine.py   → Step 4: Check rules
│   ├── nfra/analytics_engine.py    → Step 5: Health score
│   ├── nfra/rag_engine.py          → Step 6: Q&A indexing
│   └── nfra/rules/                 → Compliance rules
│
├── 📊 DATA (Organized Structure)
│   ├── data/input/samples/         → PDFs to process
│   ├── data/output/results/        → JSON outputs
│   └── data/output/jobs/           → Job tracking files
│
├── 🔧 SCRIPTS (Utilities)
│   ├── scripts/setup/              → Environment setup
│   ├── scripts/batch/              → Batch processing
│   └── scripts/utilities/          → Helper tools
│
├── ⚙️ CONFIG (Configuration)
│   ├── config/requirements.txt     → Python packages
│   ├── config/.env.example         → Settings template
│   └── config/config.yaml          → Pipeline config
│
└── sample_financial_report.pdf     → Test document (ready!)
```

---

## 📖 Documentation Guide

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **[PROJECT_FLOW.md](docs/PROJECT_FLOW.md)** | Complete explanation of pipeline | 20 min |
| **[QUICKSTART.md](docs/QUICKSTART.md)** | Get running in 5 minutes | 5 min |
| **[COMMANDS.md](docs/COMMANDS.md)** | All commands to run system | 10 min |
| **[API_REFERENCE.md](docs/API_REFERENCE.md)** | API endpoints & integration | 10 min |

**👉 Start with [PROJECT_FLOW.md](docs/PROJECT_FLOW.md) - explains everything in simple terms!**

---

## 🔧 System Requirements

```
✓ Python 3.8+            (Check: python3 --version)
✓ Node.js 14+            (Check: node --version)
✓ 4GB RAM minimum
✓ 2GB disk space
✓ macOS/Linux/Windows (WSL)
```

---

## ⚡ Running the System

### Option 1: Web Interface (Easiest)
```bash
cd /Users/ath1614/YellowSense/IDP2/frontend && npm run dev
```
Then: **http://localhost:3000/dashboard**

### Option 2: Terminal
```bash
cd /Users/ath1614/YellowSense/IDP2
source .venv/bin/activate
python nfra/nfra_pipeline.py sample_financial_report.pdf --output results.json
cat results.json | python -m json.tool
```

### Option 3: Batch Processing
```bash
cd /Users/ath1614/YellowSense/IDP2
python scripts/batch/run_disciplinary_batch.py --input-dir data/input --output-dir data/output
```

See [COMMANDS.md](docs/COMMANDS.md) for all available commands.

---

## 🎯 Pipeline Overview (8 Steps)

```
[1] OCR              → Extract text from PDF
    ↓
[2] Segmentation     → Find document sections
    ↓
[3] Table Extract    → Get financial tables
    ↓
[4] LLM Extraction   → Structure financial data
    ↓
[5] Analytics        → Calculate health score
    ↓
[6] Compliance       → Check regulations
    ↓
[7] Compilation      → Combine all results
    ↓
[8] RAG Indexing     → Enable Q&A
    ↓
Output: phase4_<jobId>.json
```

**Detailed explanation:** [PROJECT_FLOW.md](docs/PROJECT_FLOW.md#the-pipeline---step-by-step)

---

## 📊 Output Example

```json
{
  "document": {"filename": "report.pdf", "status": "processed"},
  
  "extraction": {
    "revenue": 450.5,
    "net_profit": 78.45,
    "total_assets": 1245.8
  },
  
  "analytics": {
    "financial_health_score": "83.33%",
    "gross_margin": "48.3%",
    "net_margin": "17.41%",
    "current_ratio": "2.0"
  },
  
  "compliance": {
    "compliance_score": "40%",
    "indas": "COMPLIANT",
    "sebi": "COMPLIANT"
  }
}
```

---

## ✅ Compliance Rules

The system checks **4 major frameworks:**

1. **IndAS** (Indian Accounting Standards)
   - Asset classification
   - Revenue recognition
   - Depreciation methods
   - Full disclosures

2. **SEBI** (Securities Exchange Board)
   - Related party disclosure
   - Fraud prevention
   - Corporate governance
   - Audit opinion

3. **RBI** (Reserve Bank of India)
   - Liquidity ratios
   - Capital adequacy
   - Asset quality
   - Interest rate risk

4. **BRSR** (Sustainability Reporting)
   - Environmental metrics
   - Social programs
   - Governance disclosure
   - ESG initiatives

Details: [PROJECT_FLOW.md](docs/PROJECT_FLOW.md#compliance-rules--frameworks)

---

## 🔗 Key URLs

| Service | URL |
|---------|-----|
| Dashboard | http://localhost:3000/dashboard |
| API Root | http://localhost:3000/api |
| OCR Service | http://34.47.203.146:8000 |
| LLM Service | http://34.180.45.142:8000 |

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 3000 in use | `lsof -i :3000 \| awk '{print $2}' \| xargs kill -9` |
| npm not found | `cd frontend && npm install` |
| Services offline | Run: `bash tests/test_nfra_services.sh` |
| Python error | Activate: `source .venv/bin/activate` |

More help: [COMMANDS.md](docs/COMMANDS.md#troubleshooting)

---

## 💾 File Storage

All outputs are organized in `data/`:

```
data/
├── input/samples/          ← Uploaded PDFs
└── output/
    ├── results/            ← JSON results
    └── jobs/               ← Job tracking files
```

View results:
```bash
ls -lh data/output/results/
cat data/output/results/phase4_*.json | python -m json.tool | head -50
```

---

## 🚀 Key Commands

```bash
# Start system
cd frontend && npm run dev

# Process PDF
python nfra/nfra_pipeline.py <file.pdf> --output results.json

# Check services
bash tests/test_nfra_services.sh

# View latest results
cat data/output/results/phase4_*.json | python -m json.tool

# Batch process
python scripts/batch/run_disciplinary_batch.py --input-dir <dir>
```

All commands: [COMMANDS.md](docs/COMMANDS.md)

---

## ✨ Features Highlights

✅ **100% Automated** - No manual data entry  
✅ **Fast Processing** - Results in 60-90 seconds  
✅ **Comprehensive** - 8-step analysis pipeline  
✅ **Compliance Focused** - 4 regulatory frameworks  
✅ **Professional Output** - Formatted reports + JSON  
✅ **Scalable** - Batch processing for 100+ documents  
✅ **AI-Powered** - Deep financial understanding  
✅ **Q&A Ready** - Ask questions about documents  

---

## 📈 System Status

```
✓ OCR Service:         Online (34.47.203.146:8000)
✓ LLM Service:         Online (34.180.45.142:8000)
✓ Frontend:            Ready (http://localhost:3000)
✓ Backend API:         Running
✓ Documentation:       Complete
✓ Sample Data:         Available
```

---

## 🎓 Getting Started

1. **New to the system?** → Read [PROJECT_FLOW.md](docs/PROJECT_FLOW.md)
2. **Want to run it now?** → Follow [QUICKSTART.md](docs/QUICKSTART.md)
3. **Need specific commands?** → Check [COMMANDS.md](docs/COMMANDS.md)
4. **Building integrations?** → See [API_REFERENCE.md](docs/API_REFERENCE.md)

---

## 💡 Example Workflow

```bash
# 1. Start system (1 command)
cd frontend && npm run dev

# 2.Open dashboard in browser
# http://localhost:3000/dashboard

# 3. Upload PDF
# Drag & drop or click to select file

# 4. Watch progress
# Real-time logs and progress bar

# 5. Get results
# Click "View Report" button

# 6. Download or view
# JSON or formatted report
```

**Total time:** ~5 minutes to complete result

---

**Ready?** Start here: [QUICKSTART.md](docs/QUICKSTART.md)  
**Want details?** Read: [PROJECT_FLOW.md](docs/PROJECT_FLOW.md)  
**Need help?** Check: [COMMANDS.md](docs/COMMANDS.md)

---

**Last Updated:** 17 February 2026  
**Version:** 1.0 - Production Ready  
**Status:** ✓ Fully Operational
