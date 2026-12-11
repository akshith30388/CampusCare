# 🏫 CampusCare
### The Right Support. Without the Runaround.

**AI-Powered Student Triage & Routing Platform**

> Helping students reach the right university support team through intelligent issue understanding, explainable routing, and context-preserving case management.

---

## 🎯 Challenge Track

**Track 01 – Student Triage & Routing**

CampusCare addresses a common challenge in university environments: students often struggle to identify the right department for their problems, experience repeated redirection, and have to explain the same issue multiple times.

Our goal is simple: **Students should not need to understand university administration to receive the support they need.**

---

## 🚨 The Problem

Students approach universities with different concerns involving:

- Academic difficulties
- Financial aid and fee payments
- Technical issues
- Mental health and wellbeing
- Hostel and campus facilities
- Placement and career support

However, identifying the correct department is not always straightforward.

This can lead to:
- Misrouted requests.
- Delayed assistance.
- Repeated explanations.
- Lack of ownership and accountability.
- Important issues remaining unresolved.

## 💡 Our Solution

CampusCare provides a unified AI-powered entry point for student support.

Students describe their problems in natural language. The system understands the issue, identifies the appropriate support department, evaluates urgency, and recommends a routing path.

When confidence is low or human intervention is necessary, the request is sent for human review instead of being automatically routed.

Our approach combines AI-assisted understanding with structured routing rules and accountable human oversight.

---

## ✨ Key Features

### 1. Intelligent Issue Understanding
- Natural-language student issue submission.
- AI-powered category and subcategory classification.
- Identification of priority, sensitivity, and scope.
- Structured classification output.

### 2. Smart Department Routing
- Recommends the primary support department.
- Identifies supporting departments when appropriate.
- Provides an explanation for routing decisions.
- Uses confidence thresholds to determine routing eligibility.

### 3. Human-in-the-Loop Review
- Low-confidence requests are flagged for review.
- Conflicting classifications trigger additional scrutiny.
- Sensitive cases receive restricted handling.
- Staff can review recommendations before proceeding.

### 4. Intelligent Case Management
- Unique request identification.
- Request status tracking.
- Staff assignment.
- SLA monitoring.
- Escalation for overdue requests.

### 5. Recurring Issue Identification
- Groups similar non-sensitive requests.
- Helps identify recurring student concerns.
- Supports department-level awareness without merging individual cases.

### 6. Privacy-Aware Handling
- Role-based access control.
- Sensitivity-based handling.
- Restricted access for sensitive requests.
- Support for anonymous submissions where enabled.

---

## 🔄 How CampusCare Works

```mermaid
flowchart TD
    A[Student describes a problem] --> B[AI Issue Classification]
    B --> C[Structured Classification]
    C --> D[Safety and Confidence Validation]
    D --> E{Routing Decision}

    E -->|High confidence and eligible| F[Department Routing]
    E -->|Low confidence or conflict| G[Human Review]
    E -->|Sensitive case| H[Restricted Handling]

    F --> I[Staff Assignment]
    G --> I
    H --> I

    I --> J[SLA Monitoring]
    J --> K[Request Tracking]
    K --> L{Resolved?}

    L -->|Yes| M[Case Closed]
    L -->|No, deadline breached| N[Escalation]
    N --> I
```

---

## 🧠 What Makes CampusCare Different?

| Traditional Support System | CampusCare |
|---|---|
| Students select departments themselves | AI helps identify the right department |
| Mostly fixed forms | Natural-language issue understanding |
| Limited routing explanation | Explainable routing recommendations |
| Requests may be repeatedly redirected | Context-aware handoff |
| Manual monitoring | SLA monitoring and escalation |
| Similar issues handled independently | Recurring issue identification |

**Our core idea: No Wrong Door.**

Regardless of where a student starts, their issue should reach the appropriate support pathway.

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | SQLite |
| AI Classification | LLM-based structured classification |
| Validation | Pydantic and deterministic rule-based checks |
| Routing | Confidence-aware routing engine |
| Case Management | SLA and escalation engine |

---

## 🔐 Responsible AI & Human Oversight

CampusCare does not treat every AI prediction as an unquestionable decision.

The system incorporates:
- Confidence-based routing decisions.
- Rule-based validation.
- Human review for uncertain cases.
- Restricted handling of sensitive requests.
- Explainable routing recommendations.

The objective is to use AI to improve support accessibility while retaining appropriate human responsibility.

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### Clone the repository

```bash
git clone https://github.com/akshith30388/CampusCare.git
cd CampusCare
```

### Environment Setup

```bash
cp .env.example .env
```

Add `OPENAI_API_KEY` / `LLM_API_KEY` if using live LLM classification (optional — deterministic rule fallback works without an API key).

### Backend Setup

```bash
cd backend

python -m venv .venv
```

Activate the environment:

**Windows**
```bash
.venv\Scripts\activate
```

**macOS/Linux**
```bash
source .venv/bin/activate
```

Install dependencies, seed demo data, and start the server:

```bash
pip install -r requirements.txt
python seed.py
uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

Open the local development URL displayed by Vite (`http://localhost:5173`).

---

## 📸 Screenshots & Demo

### Sign In
![CampusCare Sign In](docs/screenshots/01-login.png)

### Student Portal
![Student Portal](docs/screenshots/02-student-portal.png)

### AI Triage Interface
![AI Triage Interface](docs/screenshots/03-ai-triage.png)

### Routing Recommendation
![Routing Recommendation](docs/screenshots/04-routing-result.png)

### Case Tracking
![Case Tracking](docs/screenshots/05-case-tracking.png)

### Staff Dashboard
![Staff Dashboard](docs/screenshots/06-staff-dashboard.png)

### Staff Case Details
![Staff Case Details](docs/screenshots/07-staff-case-details.png)

### Admin Overview & Analytics
![Admin Overview](docs/screenshots/08-admin-overview.png)

---

## 👥 Team

Built collaboratively for the ServiceNow student support innovation challenge.

Add team member names, roles, and contributions here.

---

## 🔮 Future Enhancements

- Multilingual student support.
- Improved integration with university systems.
- More advanced recurring-issue analytics.
- Enhanced staff workload optimization.
- Additional accessibility features.

---

## ❤️ Our Vision

We believe accessing university support should be simple, transparent, and human.

**CampusCare transforms student support from a process where students must find the right department into a system where the right support finds the student.**
