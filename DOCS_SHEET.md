# Automated Analytics Reporting & WhatsApp Distribution System

## 1. Document Info
- Project: Automated Analytics Reporting System
- Version: 1.0
- Owner: Internal Automation / Analytics Team
- Purpose: End-to-end operational and technical documentation for report generation, approval, and WhatsApp delivery.

## 2. Executive Summary
This system automates daily analytics reporting. It generates reports from backend data, converts outputs into image format, sends them for review, and distributes only approved reports to WhatsApp groups.  
Core focus: reliability, low cost, and maintainability.

## 3. Objectives
1. Eliminate manual report preparation.
2. Prevent distribution of incorrect reports.
3. Deliver approved reports reliably to operational groups.
4. Support review and approval before sending.
5. Keep monthly infrastructure cost low.

## 4. High-Level Workflow
```text
Daily Scheduler (10:00 PM IST)
        ->
Run Python Analytics Script
        ->
Generate Excel Report
        ->
Convert Sheets to Images
        ->
Send Preview to Reviewer
        ->
Approval Decision
        -> Approved: Send to WhatsApp Groups
        -> Rejected: Stop Workflow + Alert
```

## 5. System Architecture

### 5.1 Orchestration Layer (n8n)
- Schedule workflow runs.
- Execute Python scripts.
- Handle approval/rejection gate.
- Trigger WhatsApp distribution.

### 5.2 Analytics Layer (Python)
- Fetch data from source DB.
- Compute metrics and KPIs.
- Generate Excel report.
- Convert sheets to image files.

### 5.3 Messaging Layer (Node.js WhatsApp Service)
- Maintain WhatsApp Web session.
- Expose API endpoint for image sending.
- Send image files to configured WhatsApp groups.

### 5.4 Infrastructure Layer
- Ubuntu VPS (recommended)
- Python runtime
- Node.js runtime
- n8n service

## 6. Recommended Infrastructure
- CPU: 1 vCPU
- RAM: 2 GB
- Storage: 20-40 GB SSD
- OS: Ubuntu LTS
- Network: Stable internet + basic firewall

## 7. Project Layout (Example)
```text
automation-system/
|
|-- python/
|   `-- run_report.py
|
|-- reports/
|   `-- Counsellor_Attempts.xlsx
|
|-- images/
|   |-- arf_l1.png
|   |-- arf_l2.png
|   `-- arf_summary.png
|
|-- whatsapp/
|   `-- whatsapp-server.js
|
`-- workflows/
    `-- n8n-workflow.json
```

## 8. Workflow Steps

### Step 1: Scheduler
- Cron: `0 22 * * *`
- Timezone: `Asia/Kolkata`
- Run time: Daily at 10:00 PM IST

### Step 2: Run Analytics Script
- Command: `python3 /automation/python/run_report.py`
- Output: Excel + PNG images

### Step 3: Load Images
- Path: `/automation/images/*.png`
- Validate files exist before next step.

### Step 4: Preview
- Send preview via Telegram / Email / Dashboard.
- Reviewer checks accuracy before approval.

### Step 5: Approval Gate
- Endpoints:
  - `/approve-report`
  - `/reject-report`

### Step 6: Decision Routing
- `approved == true` -> continue distribution.
- Otherwise -> stop run and notify team.

### Step 7: WhatsApp Distribution
- API request:
  - `POST http://localhost:3000/send`
- Payload:
```json
{
  "group": "GROUP_ID",
  "image": "/automation/images/arf_l1.png"
}
```
- Send multiple images sequentially to preserve order.

## 9. Approval Flow
```text
Report Generated
    ->
Preview Sent to Reviewer
    ->
Reviewer Validates Data
    ->
Approve / Reject
    ->
Approved: Send to WhatsApp Groups
Rejected: Stop + Alert
```

## 10. Manual Trigger
- Webhook example: `https://server-domain/webhook/run-report`
- Use cases:
  - Re-run after data correction
  - On-demand execution from mobile

## 11. Validation & Error Handling
- Example check:
```python
if total_attempts < 50:
    raise Exception("Data validation failed")
```
- Recommended safeguards:
  - Null/missing data checks
  - Empty report detection
  - Image generation success check
  - Retry with backoff for transient failures

## 12. Security Best Practices
- Use dedicated WhatsApp number.
- Restrict webhook and approval endpoints.
- Store credentials in environment variables.
- Enforce SSH key login for server access.
- Enable logging and monitoring.

## 13. Deployment Options

### Local
- Cost: `INR 0`
- Constraint: system must stay online continuously
- Suitable for development/testing

### Cloud VPS (Recommended)
- Spec: Ubuntu + 2 GB RAM
- Cost: `INR 400-600/month` (approx)
- Benefits: 24/7 uptime, reliable scheduling, remote access

## 14. Operational Cost
| Component | Estimated Cost |
|---|---|
| n8n | Free |
| Python analytics | Free |
| WhatsApp service | Free |
| VPS hosting | INR 400-600/month |

Total estimated monthly cost: `INR 400-600`

## 15. Operations Runbook

### Daily
- Verify workflow triggered at 10:00 PM IST.
- Confirm preview message received.
- Approve/reject within defined SLA.

### Weekly
- Check WhatsApp session health.
- Review failed runs and retries.
- Rotate/clean logs and old images.

### Incident Response
1. Identify failed step (script, image generation, approval, send).
2. Fix root issue.
3. Re-run using manual webhook.
4. Confirm report delivered to all groups.
5. Log RCA and preventive action.

## 16. Future Enhancements
- Web-based approval dashboard
- Unified report/image gallery
- Automated anomaly detection
- Slack/Telegram fallback alerting
- Smart multi-group routing rules

## 17. Conclusion
This automation system provides a practical, low-cost, and scalable process to generate, validate, and distribute analytics reports with controlled approvals. It reduces manual effort, improves reliability, and is ready for future expansion.

