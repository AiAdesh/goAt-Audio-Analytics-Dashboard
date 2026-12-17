# goAt Audio – Customer Segmentation & Analytics Dashboard

An end-to-end data analytics platform built to understand customer behaviour, purchasing patterns, product performance, customer reviews, and support trends for a fictional consumer electronics brand.

\<p align="center">   \<a href="[https://goat-audio-analytics-dashboard.vercel.app/](https://goat-audio-analytics-dashboard.vercel.app/)">     \*\*Live Dashboard\*\*   \</a> \</p>

## Dashboard Preview

![goAt Audio Executive Dashboard](docs/screenshots/executive-overview.png)
## Project Overview

**goAt Audio** is a fictional consumer electronics brand created for this Data Science and Machine Learning project.

The platform transforms customer, order, product, review, and support data into actionable business insights through an interactive analytics dashboard.

It combines data processing, machine learning, REST APIs, and a modern web interface.

## Key Features

- **Executive Overview:** Monitor important business and customer metrics.
- **Customer Segmentation:** Group customers using K-Means clustering.
- **Customer Analytics:** Explore customer demographics and purchasing behaviour.
- **Product Analytics:** Understand product performance and sales patterns.
- **Reviews & Support:** Analyse customer feedback and support tickets.
- **Drift Analysis:** Monitor changes in customer and data patterns.

## Technology Stack

| Category         | Technologies          |
| ---------------- | --------------------- |
| Programming      | Python, JavaScript    |
| Data Analysis    | Pandas, NumPy         |
| Visualization    | Matplotlib, Seaborn   |
| Machine Learning | Scikit-learn, K-Means |
| Backend          | FastAPI               |
| Frontend         | React, Vite           |
| Deployment       | Render, Vercel        |

## Dataset

The project uses synthetically generated datasets:

| Dataset             | Records |
| ------------------- | ------: |
| Customers           |   6,000 |
| Orders              |  16,000 |
| Reviews             |   8,000 |
| Support Tickets     |   5,000 |
| Segmented Customers |   6,000 |

No real customer or personally identifiable information is used.

## Project Architecture

```text
goAt-Audio-Analytics-Dashboard/
│
├── Server/             # FastAPI backend and analytics
├── client/             # React frontend
├── data/
│   ├── raw/            # Original datasets
│   └── processed/      # Processed datasets
├── docs/               # Project documentation
├── requirements.txt    # Python dependencies
└── README.md
```

## Live Deployment

- **Frontend:** [https://goat-audio-analytics-dashboard.vercel.app/](https://goat-audio-analytics-dashboard.vercel.app/)
- **Backend API:** [https://goat-audio-backend.onrender.com/](https://goat-audio-backend.onrender.com/)
- **API Health Check:** [https://goat-audio-backend.onrender.com/api/v1/health](https://goat-audio-backend.onrender.com/api/v1/health)

*Note: The backend is hosted on Render's free tier and may take some time to wake up after inactivity.*

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/AiAdesh/goAt-Audio-Analytics-Dashboard.git
cd goAt-Audio-Analytics-Dashboard
```

### 2. Set up the Python environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Start the backend

```bash
python -m uvicorn Server.app.api.main:app --reload --port 8000
```

Backend API documentation:

[http://localhost:8000/docs](http://localhost:8000/docs)

### 4. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend:

[http://localhost:5173](http://localhost:5173)

## Project Objective

The objective of this project is to demonstrate how data science and machine learning can support business decision-making by identifying customer segments, analysing purchasing patterns, monitoring customer feedback, and generating meaningful business insights.

## Project Status

**Developed and deployed.** Further improvements and features are in progress.

---

**Developed as a Data Science & Machine Learning project.**

