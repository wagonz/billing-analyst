# Healthcare Billing Analysis System

## 📌 Overview
This project simulates a healthcare billing system similar to workflows used in enterprise platforms like Epic. It demonstrates how billing records are processed, validated, and analyzed to identify issues such as denied claims.

## 🎯 Purpose
The goal of this project is to showcase skills relevant to an Application Analyst role, including:
- Data analysis and reporting
- Business logic implementation
- Troubleshooting billing workflows
- Backend API development

## 🧱 Tech Stack
- Node.js (Express)
- MySQL
- REST API
- SQL

## ⚙️ Features

### 🧾 Billing System
- Create and retrieve billing records
- Link billing records to patients

### 🧠 Business Logic
- Automatically deny claims with missing insurance
- Flag high-cost claims (> $10,000) for review

### 📊 Analyst Reporting
- Summary of claims by status
- Identification of denied claims
- Root cause analysis (missing insurance, high cost)

### 📁 Logging
- Logs denied and flagged claims for troubleshooting

## 🚀 API Endpoints

| Endpoint | Description |
|--------|------------|
| GET /billing | Get all billing records |
| POST /billing | Add a billing record |
| GET /billing/denied | Get denied claims |
| GET /billing/issues | Identify problem claims |
| GET /billing/summary | Summary statistics |
| GET /billing/analysis | Grouped analysis |

## 🧪 Example Request

POST /billing

```json
{
  "patient_id": 1,
  "procedure_code": "PROC999",
  "amount": 15000,
  "insurance_provider": null
}
