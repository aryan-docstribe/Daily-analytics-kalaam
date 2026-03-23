# Twilio WhatsApp Automation Guide

## 1. Goal

This document explains how to automate your existing analytics scripts so that:

1. A Python report script runs automatically in the background.
2. The script generates an Excel report.
3. One or more Excel sheets are converted into images.
4. The image is sent to your WhatsApp with a caption using the Twilio API.

This guide is written for a beginner and is based on the current project structure in this repository.

## 2. Current Project Situation

Your repository already has the main building blocks:

- `daily_analytics.py` generates an Excel file such as `Daily_Analytics_Report_DD-MM-YYYY_to_DD-MM-YYYY.xlsx`
- `counsellor_attempts_analysis.py` generates Excel reports inside the `reports/` folder
- `whatsapp_test.py` already demonstrates:
  - exporting an Excel sheet as an image with `excel2img`
  - uploading that image to a public URL
  - sending the image by WhatsApp through Twilio

That means your automation does not need to start from zero. You mainly need to make the scripts production-ready and connect them in one clean pipeline.

## 3. Recommended Architecture

The simplest production-friendly approach is:

1. Create one wrapper script, for example `run_and_send_report.py`
2. This wrapper script should:
   - accept date inputs automatically
   - call the report generator
   - detect the generated Excel file
   - export the required worksheet to PNG
   - send the PNG using Twilio WhatsApp
   - log success or failure
3. Schedule this wrapper script using Windows Task Scheduler

So the final flow becomes:

`Task Scheduler -> Python wrapper -> Excel report -> Sheet image -> Twilio WhatsApp message`

## 4. High-Level Flow

### Option A: Single report, single image

Use this when you want one Excel file and one image sent daily.

Flow:

1. Scheduler starts the script every day.
2. Python runs `daily_analytics.py` for today’s date.
3. Excel is saved.
4. `Patient Engagement` sheet is exported to PNG.
5. PNG is uploaded to a public URL.
6. Twilio sends that image to your WhatsApp with a caption.

### Option B: Multiple reports, multiple images

Use this when you want several report scripts to run together.

Flow:

1. Scheduler starts one master script.
2. Master script runs:
   - `daily_analytics.py`
   - `counsellor_attempts_analysis.py`
   - any other reporting script
3. For each output file, selected sheets are converted to images.
4. Images are sent individually or grouped by message sequence.

## 5. What Must Change in Your Current Scripts

At the moment, the main issue is that some scripts are interactive.

Examples:

- `daily_analytics.py` currently asks the user for inputs when run
- `counsellor_attempts_analysis.py` asks for `START date` and `END date`
- `whatsapp_test.py` asks for the target phone number interactively

Automation should not depend on typing into the terminal. So before full automation, convert these scripts into non-interactive scripts.

### Minimum refactor required

Each script should support:

1. Inputs from command-line arguments or environment variables
2. Predictable output file names
3. Clear exit status
4. Logging to console or log file

### Example target behavior

Instead of:

`python daily_analytics.py`

and then entering values manually, the better automation form is:

`python daily_analytics.py --start-date 16-03-2026 --end-date 16-03-2026 --center "KIMS"`

And instead of typing the phone number in `whatsapp_test.py`, it should read:

- recipient number from `.env`
- caption template from config
- sheet name from config

## 6. Detailed Implementation Plan

## Phase 1: Standardize Inputs

### Step 1: Create a config strategy

Use a `.env` file for secrets and a simple config section for non-secret settings.

Store secrets in `.env`:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `WHATSAPP_TO`
- database credentials if not already loaded elsewhere

Store non-secret settings in code or a JSON/YAML config:

- report script name
- worksheet name to export
- caption template
- output directory
- schedule time

### Step 2: Add CLI arguments to the report scripts

For each script you want to automate:

1. Add `argparse`
2. Accept:
   - `--start-date`
   - `--end-date`
   - `--center` if required
   - `--output-dir`
3. If CLI arguments are missing, optionally fall back to interactive mode

This is the best beginner-friendly pattern because:

- manual use still works
- automation also works

## Phase 2: Make Output Deterministic

### Step 3: Save files in fixed folders

Use a clean output structure such as:

- `reports/excel/`
- `reports/images/`
- `logs/`

### Step 4: Use stable filenames

Examples:

- `reports/excel/daily_analytics_2026-03-16.xlsx`
- `reports/images/patient_engagement_2026-03-16.png`

Stable naming makes automation much easier than timestamp-only naming.

If you still want timestamps, use both:

- business date
- run timestamp

Example:

- `daily_analytics_2026-03-16_20260316_220000.xlsx`

## Phase 3: Convert Excel Sheet to Image

### Step 5: Choose the worksheet to send

From your current code, one obvious candidate is:

- `Patient Engagement`

You can later add:

- `Patient Engagement Combined`
- `Patient Engagement ARF`
- sheets from `counsellor_attempts_analysis.py`

### Step 6: Export sheet as image

Your existing `whatsapp_test.py` already uses `excel2img.export_img(...)`.

Target process:

1. Find the generated Excel file path
2. Call `excel2img.export_img(excel_file, image_file, sheet_name, None)`
3. Save PNG into `reports/images/`

Important note:

- `excel2img` usually works best on Windows with Microsoft Excel installed
- if this becomes unstable on a server, you may later replace it with a browser-based or openpyxl-based rendering solution

## Phase 4: Send Through Twilio WhatsApp

### Step 7: Prepare Twilio account

You need:

1. A Twilio account
2. WhatsApp Sandbox for testing
3. A verified phone number joined to the sandbox

For testing, Twilio usually requires the receiving number to join the sandbox manually.

### Step 8: Prepare media hosting

Twilio WhatsApp requires a publicly accessible media URL.

That means Twilio cannot directly read a local file like:

`C:\reports\images\patient_engagement.png`

You need to upload the file somewhere public first.

Your current prototype uploads to a temporary host. For production, a better option is:

1. AWS S3 with a pre-signed URL
2. Cloudinary
3. Azure Blob Storage with SAS URL
4. A small internal public file server

Recommended production choice:

- Cloudinary for simplicity
- S3 for long-term scalability

Avoid relying on temporary anonymous hosts in production because:

- availability is uncertain
- privacy is weak
- links may expire unexpectedly

### Step 9: Send the WhatsApp message

The Twilio send step should include:

1. caption text
2. image media URL
3. recipient number

Example caption patterns:

- `Daily Analytics Report - 16 Mar 2026`
- `Patient Engagement Performance - 16-03-2026`
- `Counsellor Attempts Summary - 16-03-2026`

## Phase 5: Run in Background Automatically

### Step 10: Create a master wrapper script

Create one orchestrator such as:

- `run_and_send_report.py`

Its job should be:

1. calculate the date range automatically
2. run the report script
3. confirm the Excel file exists
4. export the required sheet to image
5. upload the image
6. send the WhatsApp message
7. save logs
8. handle failures gracefully

### Step 11: Schedule it

On Windows, use Task Scheduler.

Suggested schedule:

1. Trigger: Daily
2. Time: for example 8:30 PM
3. Action:
   - program: Python executable from `.venv`
   - argument: `run_and_send_report.py`
   - start in: project folder

Enable:

- run whether user is logged in or not
- retry on failure
- stop task if it hangs too long

## 7. Suggested Project Structure

You can organize the automation like this:

```text
Daily Analytics kalaam/
  reports/
    excel/
    images/
  logs/
  daily_analytics.py
  counsellor_attempts_analysis.py
  run_and_send_report.py
  media_uploader.py
  whatsapp_sender.py
  config.py
  .env
```

Suggested responsibility split:

- `run_and_send_report.py`: orchestration
- `media_uploader.py`: upload image and return public URL
- `whatsapp_sender.py`: send Twilio message
- `config.py`: load environment variables and defaults

## 8. Production-Grade Workflow Example

Here is the ideal step-by-step daily automation:

1. At 8:30 PM, Windows Task Scheduler starts `run_and_send_report.py`
2. The script computes:
   - start date = today
   - end date = today
3. It runs `daily_analytics.py` in automation mode
4. The Excel file is saved to `reports/excel/`
5. The script exports `Patient Engagement` sheet to PNG
6. PNG is uploaded to Cloudinary or S3
7. Twilio sends the image and caption to your WhatsApp
8. Success and failure logs are written to `logs/automation.log`
9. If the job fails, an error alert is sent to you

## 9. Error Handling You Should Include

Beginner systems often fail because they skip this section. Do not skip it.

Add checks for:

1. Database connection failure
2. No data returned
3. Excel file not generated
4. Image export failure
5. Upload failure
6. Twilio API failure
7. Invalid phone number
8. Duplicate send on rerun

Recommended behavior:

- log the exact error
- do not silently fail
- optionally send a fallback text-only WhatsApp or email alert

## 10. Logging Strategy

Use one log file per day or one rolling log file.

Each run should log:

- start time
- script name
- date range
- output Excel path
- output image path
- upload URL
- Twilio message SID
- final status

Example statuses:

- `RUN_STARTED`
- `EXCEL_CREATED`
- `IMAGE_EXPORTED`
- `MEDIA_UPLOADED`
- `WHATSAPP_SENT`
- `RUN_FAILED`

## 11. Security Considerations

### Do not keep secrets in source files

Keep these only in `.env` or a secret manager:

- Twilio SID
- Twilio auth token
- database password

### Do not use temporary public hosts for sensitive data in production

If the report contains patient or business-sensitive information, use controlled storage like:

- S3 with expiring signed URLs
- Azure Blob SAS links
- Cloudinary with restricted delivery options

### Be careful with patient data on WhatsApp

If the report contains identifiable or regulated healthcare data, check your compliance policy before sending it over WhatsApp.

This is especially important if:

- patient names are visible
- phone numbers are visible
- treatment data is visible

## 12. Advantages of the Twilio Approach

This approach is strong when:

- you want direct control in Python
- your report logic already lives in Python
- you want fewer moving parts
- you want fast daily delivery to one or a few recipients

Main benefits:

- simple architecture
- reuse of your current scripts
- easier debugging for developers
- lower orchestration complexity

## 13. Limitations of the Twilio Approach

This approach becomes harder when:

- many approvals are needed
- many different recipients or groups are involved
- non-developers need visibility into the workflow
- you need rich branching logic without coding

Also note:

- WhatsApp group messaging through Twilio is not the same as personal WhatsApp automation
- Twilio’s official WhatsApp flow is best for approved business messaging, not arbitrary personal group automation

## 14. Best Use Case for This Approach

Choose this approach if:

- you want the quickest reliable automation path
- you are comfortable keeping orchestration in Python
- approvals are not required before every send
- the message goes to one number, a small list, or a business-managed WhatsApp destination

## 15. Recommended Build Order

Build it in this exact order:

1. Make one report script non-interactive
2. Save Excel to a fixed folder
3. Export one sheet to PNG
4. Send PNG to your own WhatsApp through Twilio sandbox
5. Replace temporary media hosting with production storage
6. Add logging
7. Add scheduling
8. Add retries and failure alerts
9. Expand to multiple reports or recipients

## 16. Final Recommendation

For your first production automation, this should be your first implementation path.

Reason:

- your reporting logic is already in Python
- there is already a Twilio proof of concept in this repo
- the engineering effort is lower than building a full approval workflow first

If your first goal is:

`Run script -> generate Excel -> create image -> send on WhatsApp automatically`

then the Twilio Python orchestration approach is the best first system to build.
