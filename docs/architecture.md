# WasteLens AI - Architecture & Design Details

This document outlines the technical architecture, data model, validation rules, and heuristic calculations driving the WasteLens AI MVP.

---

## 1. High-Level Architecture

WasteLens AI is structured as a decoupled web application with a FastAPI backend and a React + Vite frontend. Communication is managed entirely via RESTful JSON APIs.

```mermaid
graph TD
    User[Web User] <--> Frontend[React SPA]
    Frontend -- File Upload (CSV) --> API_Upload[FastAPI: POST /api/upload]
    Frontend -- Resource Array --> API_Analyze[FastAPI: POST /api/analyze]
    Frontend -- Dashboard State --> API_Report[FastAPI: POST /api/report]
    
    API_Upload --> Validator[utils/validator.py]
    API_Analyze --> WDE[decision_engine/wde.py]
    API_Report --> PDFGen[reports/generator.py]
```

### Backend (Python/FastAPI)
- **FastAPI**: Handles high-performance routing, dependency injection, and automatic schema documentation via OpenAPI.
- **Pandas**: Used for high-speed parsing, structure validation, and numerical checks of CSV rows.
- **ReportLab**: Programmatically draws vector tables, text, and styles to render high-quality PDF files entirely in memory.

### Frontend (React/Vite)
- **React 18**: Dynamic component-based rendering.
- **Tailwind CSS**: Core CSS design token styles, custom gradients, glassmorphism, and layouts.
- **Framer Motion**: Page transitions, entry animations, and hover states.
- **Recharts**: Responsive canvas vector charts (Pie, Bar, Line) styled to match the dark slate visual palette.

---

## 2. WasteLens Decision Engine (WDE) Heuristics

The core scoring engine parses individual resource attributes across multiple dimensions to produce a consistent Waste Score (0-100), Priority level, Confidence value, and advisory text.

### Heuristic Scoring Formula

For a given resource $R$, the waste score $W(R)$ is computed heuristically:

1. **Hardware Resources (VM, Database, Storage)**:
   - **Base Environment Penalties**:
     - Development environment: $+10$ points
     - Staging environment: $+5$ points
     - Production environment: $-15$ points (risk mitigation)
   - **Project Status Penalities**:
     - Status is "Abandoned": $+35$ points
     - Status is "Completed": $+20$ points
     - Status is "Active": $+0$ points
   - **Idle Penalties**:
     - Idle days $> 60$: $+35$ points
     - Idle days $> 30$: $+20$ points
     - Idle days $> 14$: $+10$ points
   - **Utilization Metrics**:
     - CPU utilization ($C$), RAM utilization ($M$), Storage utilization ($S$)
     - Average Utilization $U_{avg}$ is computed as:
       - Storage: $U_{avg} = S$
       - Database: $U_{avg} = 0.4 \cdot C + 0.6 \cdot M$
       - VM: $U_{avg} = 0.5 \cdot C + 0.3 \cdot M + 0.2 \cdot S$
     - Penalties:
       - $U_{avg} < 5.0\%$: $+25$ points
       - $U_{avg} < 15.0\%$: $+15$ points
       - $U_{avg} < 30.0\%$: $+5$ points
   - **Network Factor**:
     - Throughput $< 0.1 \text{ MB/s}$: $+10$ points
     - Throughput $> 10.0 \text{ MB/s}$: $-15$ points
   - **Structural Dependency Mitigation**:
     - $D$ is the dependency count.
     - If $D == 0$: $+10$ points
     - Else: $-\min(25, D \cdot 4)$ points (high dependencies reduce probability of decommissioning)

2. **Software Licenses**:
   - Status is "Abandoned": $+40$ points
   - Status is "Completed": $+25$ points
   - Idle days $> 90$: $+40$ points
   - Idle days $> 30$: $+20$ points
   - Dependency $D == 0$: $+20$ points; else $-\min(15, D \cdot 5)$ points.

3. **Urgency Adjustments**:
   - If computed $W(R) > 30.0$ and monthly cost $> \$1,000$: $+10$ points (to prioritize expensive leakages).
   - Final score is bounded: $W(R) \in [0, 100]$.

---

## 3. Data Validation Lifecycle

Strict validation guards are implemented in `backend/utils/validator.py` using Pandas:
- **Missing Columns Check**: Rejects upload if any of the required columns are missing.
- **Data Completeness**: Flags any cells containing empty values.
- **Range Constraints**: Rejects negative costs, negative idle days, negative dependency counts, and percentage values outside $[0, 100]$.
