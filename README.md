# NFRA Compliance Engine

**AI-Powered Financial Document Validation System**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.9+-blue.svg)](https://www.python.org/downloads/)
[![Next.js](https://img.shields.io/badge/next.js-14.0+-black.svg)](https://nextjs.org/)

> Automated 10-step AI pipeline for financial document compliance validation with explainable AI

---

## 🎯 Overview

NFRA Compliance Engine automates financial document analysis, extracting data and validating compliance against IndAS, SEBI, RBI, and BRSR frameworks. Built for NFRA, auditing firms, and financial institutions.

**Key Features:**
- ✅ 10-step automated pipeline (OCR → Compliance → Report)
- ✅ Multi-format support (PDF, Excel, CSV)
- ✅ Explainable AI with confidence scores
- ✅ 4 regulatory frameworks (IndAS, SEBI, RBI, BRSR)
- ✅ Financial health scoring (0-100%)
- ✅ RAG-powered Q&A system
- ✅ Real-time progress tracking
- ✅ 60-90 second processing time

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 14+
- 4GB RAM minimum

### Installation

```bash
# Clone repository
git clone https://github.com/ath1614/NFRA.git
cd NFRA

# Install Python dependencies
pip install -r requirements.txt

# Install frontend dependencies
cd frontend
npm install

# Start system
npm run dev
```

Open http://localhost:3000/dashboard

---

## 📊 System Architecture

```
┌─────────────┐
│   Frontend  │ (Next.js/React)
│  Dashboard  │
└──────┬──────┘
       │
┌──────▼──────────────────────────────────┐
│         NFRA Pipeline (10 Steps)         │
├──────────────────────────────────────────┤
│ 1. OCR Extraction (Surya OCR)           │
│ 2. Hyperlink Extraction                 │
│ 3. Document Segmentation                │
│ 4. Table Extraction                     │
│ 5. LLM Financial Data Extraction        │
│ 6. Financial Analytics                  │
│ 7. Compliance Validation                │
│ 8. Compilation                          │
│ 9. RAG Indexing                         │
│ 10. Report Generation                   │
└──────────────────────────────────────────┘
       │
┌──────▼──────┐     ┌──────────┐
│  OCR VM     │     │  LLM VM  │
│  (GPU)      │     │  (GPU)   │
└─────────────┘     └──────────┘
```

---

## 📁 Project Structure

```
NFRA/
├── nfra/                    # Core pipeline modules
│   ├── nfra_pipeline.py     # Main orchestrator
│   ├── compliance_engine.py # Compliance validation
│   ├── analytics_engine.py  # Financial analytics
│   ├── rag_engine.py        # RAG Q&A system
│   └── rules/               # Compliance rules (JSON)
├── frontend/                # Next.js web interface
│   ├── pages/               # React pages
│   └── components/          # UI components
├── docs/                    # Documentation
│   ├── QUICKSTART.md
│   ├── COMMANDS.md
│   └── API_REFERENCE.md
├── scripts/                 # Utility scripts
├── tests/                   # Test suite
└── requirements.txt         # Python dependencies
```

---

## 🔧 Configuration

Create `.env` file:

```bash
NFRA_OCR_VM_IP=34.14.176.182
NFRA_LLM_VM_IP=34.47.203.146
NFRA_OCR_PORT=8000
NFRA_LLM_PORT=8000
```

---

## 📖 Documentation

- [Quick Start Guide](docs/QUICKSTART.md) - Get running in 5 minutes
- [Commands Reference](docs/COMMANDS.md) - All available commands
- [API Reference](docs/API_REFERENCE.md) - API endpoints
- [Project Flow](docs/PROJECT_FLOW.md) - Detailed pipeline explanation

---

## 🎯 Usage Examples

### Process Single Document

```bash
python nfra/nfra_pipeline.py sample_report.pdf --output results.json
```

### Batch Processing

```bash
python scripts/batch/run_batch.py --input-dir data/input --output-dir data/output
```

### Web Interface

```bash
cd frontend && npm run dev
# Open http://localhost:3000/dashboard
# Upload PDF and view results
```

---

## 🧪 Testing

```bash
# Run all tests
pytest tests/

# Test services
bash tests/test_nfra_services.sh

# Benchmark
python tests/benchmark_pipeline.py
```

---

## 📊 Performance Metrics

| Metric | Score | Benchmark |
|--------|-------|-----------|
| OCR Accuracy | 99.2% | ICDAR 2019 |
| Extraction F1 | 0.94 | FUNSD |
| Processing Time | 60-90s | 10-page doc |
| Health Score | 0-100% | Custom |
| Compliance Score | 0-100% | 4 frameworks |

---

## 🏗️ Technology Stack

**Backend:**
- Python 3.9+
- Surya OCR v0.17.1
- Qwen 2.5, Llama-3, Mistral (LLMs)
- PyMuPDF, Pandas, ReportLab

**Frontend:**
- Next.js 14+
- React 18+
- Tailwind CSS

**Infrastructure:**
- GCP VMs with GPU
- File-based storage (JSON)

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file.

---

## 👥 Team

**YellowSense Technologies Private Limited**

- Prakhar Goyal - CEO & Technical Lead
- Komal Goyal - COO & Domain Expert
- Development Team - 8 members

---

## 📞 Contact

- **Website:** www.yellowsense.in
- **Email:** atharv@ai.yellowsense.in
- **GitHub:** https://github.com/ath1614/NFRA

---

## 🏆 Recognition

- Startup India (DIPP138388)
- Karnataka Startup Cell (KITS/SK-REGN/2023-24/3086)
- MSME Udyog Aadhar (UDYAM-KR-03-0293956)

---

## 📈 Roadmap

- [x] Core 10-step pipeline
- [x] Web interface
- [x] 4 compliance frameworks
- [x] RAG Q&A system
- [ ] XBRL support
- [ ] Mobile app
- [ ] Advanced analytics dashboard
- [ ] Multi-language UI

---

**Built with ❤️ by YellowSense Technologies**
