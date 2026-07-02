# WasteLens AI - Making Invisible Digital Waste Visible

WasteLens AI is a production-quality, AI-assisted Digital Waste Analysis Platform MVP. It allows organizations to upload infrastructure data, analyze resource utilization using a multi-factor decision engine, and prioritize cost-saving actions via an interactive dashboard or a formatted PDF report.

---

## Tech Stack

### Frontend
- **React 18** (Vite SPA)
- **Tailwind CSS** (Custom dark premium styling tokens)
- **Framer Motion** (Page transitions & micro-animations)
- **React Router** (Client-side routing)
- **Recharts** (Custom vector charts)
- **React Dropzone** (Drag-and-drop file uploader)

### Backend
- **FastAPI** (REST endpoints)
- **Python / Pandas** (Data ingestion & validation)
- **ReportLab** (Dynamic PDF report generation)
- **Pydantic** (Data modeling & schemas)

---

## Directory Structure

```text
wastelens-ai/
├── sample-data/         # Static datasets for testing sandbox
├── docs/                # Architecture design specifications
├── backend/
│   ├── api/             # FastAPI API controllers
│   ├── decision_engine/ # WDE (WasteLens Decision Engine) heuristics
│   ├── schemas/         # Pydantic serialization models
│   ├── reports/         # PDF generator using ReportLab
│   ├── utils/           # CSV verification and validation scripts
│   ├── prediction/      # Placeholder for future forecasting algorithms
│   ├── ml/              # Placeholder for future classification training
│   └── integrations/    # Placeholder for cloud native SDK pipelines
└── frontend/
    └── src/
        ├── components/  # Buttons, Card wrappers, charts, Badges
        ├── pages/       # Landing, Upload, Analyzing, Dashboard views
        ├── layouts/     # Header/Footer scaffolding
        ├── hooks/       # useAnalysis context wrapper
        └── services/    # Fetch API integrations
```

---

## Setup & Running the Project

### Prerequisites
- **Python 3.8+**
- **Node.js 16+** & **npm**

### Running the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Launch the FastAPI server:
   ```bash
   # Run from the root of the project to ensure correct module resolution:
   cd ..
   uvicorn backend.main:app --reload --port 8000
   ```
   The backend API will be available at `http://localhost:8000`. You can inspect documentation at `http://localhost:8000/docs`.

### Running the Frontend

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   The application will be available locally at `http://localhost:3000`.

---

## Future Roadmap

These architectural hooks and empty folders are prepared for downstream integration:
- **Live AWS / Azure / GCP Integration**: Direct connection to cloud providers via SDKs (Boto3, etc.) to fetch live utilization telemetry.
- **Prediction Engine**: ML-based forecasting of cost trajectories using seasonal models.
- **Carbon Analytics**: Translation of hardware waste directly into carbon footprints (Co2 emissions saved).
- **Department Insights**: Deeper comparative spending metrics across organizational units.
- **AI Copilot**: Interactive chatbot allowing natural-language queries against the infrastructure dataset.
