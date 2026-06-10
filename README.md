# Contract IQ ⚖️ — AI-Powered Contract Analysis Platform

Contract IQ is a state-of-the-art, AI-powered contract analysis platform designed to accelerate legal review processes. It extracts and classifies clauses, assesses contract risks, flags deviations from standard legal templates, and extracts key entities like contracting parties, dates, and monetary values.

The platform is designed to be **100% functional locally/offline** out-of-the-box, using a simulated local storage adapter representing a fully-functional Supabase database and authentication system. It also includes an optional high-performance Python FastAPI NLP pipeline utilizing transformers and LLMs.

---

## 🌟 Key Features

*   **📂 Drag & Drop Ingestion**: Upload PDF and Word documents up to 20MB.
*   **🤖 Automated Clause Classification**: Identifies and organizes clauses (Termination, Indemnity, Payment, SLA, Confidentiality, Liability, etc.) using AI.
*   **⚠️ Semantic Risk Assessment**: Flags clauses as **High**, **Medium**, or **Low** risk using custom rule-based and semantic logic.
*   **🔄 Deviation Detection**: Computes semantic similarity (using Sentence-BERT) against standard market templates to identify custom or unfavorable terms.
*   **🔍 Named Entity Recognition (NER)**: Automatically extracts key parties, dates, locations, and monetary values.
*   **📊 Interactive Analytics Dashboard**: Modern charts and visual breakdowns showing overall risk profiles, compliance trends, and pending renewals.
*   **⚖️ Side-by-Side Comparison**: Compare clauses across different contract versions or templates in a split-screen viewport.
*   **🔐 Zero-Configuration Authentication**: A locally-simulated Supabase client in browser storage allows instant login and data persistence without database provisioning.

---

## 🛠️ Technology Stack

### Frontend & UI
*   **Core**: React 18, TypeScript, Vite
*   **Styling**: Tailwind CSS
*   **Components**: Radix UI (shadcn/ui components)
*   **Animations**: Framer Motion (for premium micro-interactions)
*   **Charts**: Recharts
*   **Routing & Querying**: React Router DOM v6, TanStack React Query

### NLP Backend Pipeline (Optional)
*   **Framework**: FastAPI, Uvicorn
*   **Document Parsing**: `pdfplumber`
*   **Machine Learning / NLP**: 
    *   `spaCy` (`en_core_web_sm` for Named Entity Recognition)
    *   `transformers` (DistilBERT/Legal-BERT zero-shot classifier)
    *   `sentence-transformers` (`all-MiniLM-L6-v2` for semantic similarity & deviation checks)
    *   `PyTorch`

---

## 🚀 Getting Started

### Prerequisites
*   Node.js 18+ installed on your system.
*   (Optional) Python 3.10+ if you want to run the advanced NLP backend pipeline.

### Installation & Setup

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/barath2710/Contract-IQ.git
    cd Contract-IQ
    ```

2.  **Install Frontend Dependencies**:
    ```bash
    npm install
    ```

3.  **Start Frontend Dev Server**:
    ```bash
    npm run dev
    ```
    Open your browser and navigate to `http://localhost:8080/`.

---

## 🐍 Local NLP Pipeline Setup (Optional)

To enable the advanced offline ML/NLP analysis (which analyzes real PDFs instead of using client-side fallback models):

1.  **Navigate to the NLP Directory**:
    ```bash
    cd nlp_pipeline
    ```

2.  **Create a Virtual Environment**:
    ```bash
    python -m venv venv
    venv\Scripts\activate      # On Windows
    source venv/bin/activate    # On macOS/Linux
    ```

3.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    python -m spacy download en_core_web_sm
    ```

4.  **Run the FastAPI Server**:
    ```bash
    uvicorn main:app --host 127.0.0.1 --port 8000 --reload
    ```
    The NLP pipeline will load the model weights and start listening at `http://localhost:8000`.

---

## ⚙️ Building for Production

To create a optimized, minified production build of the frontend:

```bash
npm run build
```

The output will be generated in the `dist/` directory, ready to be served by any static host.

---

## 📝 Demo Usage Guide

Because the application is designed to be self-contained, presenting the platform is simple:

1.  **Sign Up / Log In**: Open the page, navigate to Login, and enter **any** email and password. Since it runs on a simulated DB, it will register you locally on the fly!
2.  **Load Demo Data**: On your dashboard page, click the **"Load Demo Data"** button. This will automatically populate local storage with mock contracts, clause risks, and history statistics.
3.  **Browse Templates**: Explore the pre-loaded templates for IT Agreements, NDAs, SOWs, and Employment Contracts under the **Templates** tab.
4.  **Analyze**: Try uploading a sample text/PDF file to experience the analyzer. If the local FastAPI server is not running and no API key is specified, the application seamlessly falls back to client-side heuristic simulation so the UI never crashes during presentations.
