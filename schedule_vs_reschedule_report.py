import os
from datetime import datetime

import pandas as pd
import psycopg2
from dotenv import load_dotenv
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

load_dotenv()


def get_db_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        port=os.getenv("DB_PORT", 5432),
    )


def parse_date(value):
    try:
        return datetime.strptime(value, "%d-%m-%Y").date()
    except ValueError:
        return None


def fetch_schedule_vs_reschedule(start_date, end_date):
    query = """
    WITH ipd_booking_calls AS (
        SELECT
            ch.id,
            ch.patient_id,
            LOWER(COALESCE(ch.call_status, '')) AS call_status,
            LOWER(COALESCE(ch.call_reason, '')) AS call_reason,
            ch.remarks,
            ch.created_at,
            (ch.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS created_at_ist
        FROM public.call_history ch
        INNER JOIN public.workflows w
            ON w.id = ch.workflow_id
        WHERE (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
          AND LOWER(COALESCE(ch.call_status, '')) = 'connected'
          AND LOWER(COALESCE(ch.call_reason, '')) = 'booking'
          AND (
              LOWER(COALESCE(w.workflow_code, '')) IN ('ipd', 'ip_admission')
              OR LOWER(COALESCE(w.workflow_name, '')) LIKE '%%ipd%%'
              OR LOWER(COALESCE(w.workflow_name, '')) LIKE '%%admission%%'
          )
    ),
    ipd_booking_latest AS (
        SELECT DISTINCT ON (c.patient_id)
            c.patient_id,
            c.remarks,
            c.created_at_ist AS booking_call_time_ist
        FROM ipd_booking_calls c
        ORDER BY c.patient_id, c.created_at DESC
    ),
    latest_appointment AS (
        SELECT DISTINCT ON (a.patient_id)
            a.patient_id,
            a.id AS appointment_id,
            a.appointment_code,
            a.status::text AS appointment_status,
            a.appointment_date,
            (a.appointment_date AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS appointment_date_ist,
            a.reschedule_count,
            a.rescheduled_from_id
        FROM public.appointments a
        ORDER BY
            a.patient_id,
            COALESCE(a.appointment_date, a.created_at) DESC,
            a.created_at DESC
    )
    SELECT
        p.uhid,
        p.client_uhid,
        p.phone,
        b.patient_id,
        p.name AS patient_name,
        b.remarks,
        b.booking_call_time_ist,
        la.appointment_id,
        la.appointment_code,
        la.appointment_status,
        la.appointment_date_ist,
        COALESCE(la.reschedule_count, 0) AS reschedule_count,
        CASE
            WHEN COALESCE(la.reschedule_count, 0) > 0 OR la.rescheduled_from_id IS NOT NULL THEN 'Rescheduled'
            WHEN la.appointment_id IS NOT NULL THEN 'Scheduled'
            ELSE 'No Appointment'
        END AS schedule_bucket
    FROM ipd_booking_latest b
    LEFT JOIN public.patients p
        ON p.id = b.patient_id
    LEFT JOIN latest_appointment la
        ON la.patient_id = b.patient_id
    ORDER BY b.booking_call_time_ist DESC, p.name ASC;
    """

    conn = get_db_connection()
    try:
        return pd.read_sql(query, conn, params=(start_date, end_date))
    finally:
        conn.close()


def style_header(cell):
    cell.font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    cell.fill = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    cell.border = Border(
        left=Side(style="thin"),
        right=Side(style="thin"),
        top=Side(style="thin"),
        bottom=Side(style="thin"),
    )


def style_cell(cell):
    cell.font = Font(name="Calibri", size=11)
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    cell.border = Border(
        left=Side(style="thin"),
        right=Side(style="thin"),
        top=Side(style="thin"),
        bottom=Side(style="thin"),
    )


def write_sheet(ws, df):
    columns = [
        "S. No",
        "UHID",
        "client_uhid",
        "phone",
        "patient_id",
        "patient name",
        "booking remarks",
        "booking call time",
        "appointment_id",
        "appointment_code",
        "appointment status",
        "appointment date",
        "reschedule_count",
        "schedule bucket",
    ]
    for idx, col_name in enumerate(columns, start=1):
        ws.cell(row=1, column=idx, value=col_name)
        style_header(ws.cell(row=1, column=idx))

    if df.empty:
        ws.cell(row=2, column=1, value="No records found")
        style_cell(ws.cell(row=2, column=1))
    else:
        for i, row in enumerate(df.itertuples(index=False), start=1):
            values = [
                i,
                row.uhid,
                row.client_uhid,
                row.phone,
                str(row.patient_id),
                row.patient_name,
                row.remarks,
                row.booking_call_time_ist.strftime("%d-%m-%Y %H:%M:%S") if pd.notna(row.booking_call_time_ist) else "",
                str(row.appointment_id) if pd.notna(row.appointment_id) else "",
                row.appointment_code,
                row.appointment_status,
                row.appointment_date_ist.strftime("%d-%m-%Y %H:%M:%S") if pd.notna(row.appointment_date_ist) else "",
                int(row.reschedule_count) if pd.notna(row.reschedule_count) else 0,
                row.schedule_bucket,
            ]
            for col_idx, value in enumerate(values, start=1):
                ws.cell(row=i + 1, column=col_idx, value=value)
                style_cell(ws.cell(row=i + 1, column=col_idx))

    widths = [8, 18, 18, 15, 38, 26, 28, 22, 38, 20, 20, 22, 16, 16]
    for idx, width in enumerate(widths, start=1):
        ws.column_dimensions[chr(64 + idx)].width = width


def write_summary(ws, df, start_str, end_str):
    scheduled_count = 0
    rescheduled_count = 0
    no_appointment_count = 0
    if not df.empty:
        scheduled_count = int((df["schedule_bucket"] == "Scheduled").sum())
        rescheduled_count = int((df["schedule_bucket"] == "Rescheduled").sum())
        no_appointment_count = int((df["schedule_bucket"] == "No Appointment").sum())

    ws["A1"] = "Metric"
    ws["B1"] = "Count"
    style_header(ws["A1"])
    style_header(ws["B1"])

    ws["A2"] = "IPD booking patients"
    ws["B2"] = len(df)
    ws["A3"] = "Scheduled"
    ws["B3"] = scheduled_count
    ws["A4"] = "Rescheduled"
    ws["B4"] = rescheduled_count
    ws["A5"] = "No Appointment"
    ws["B5"] = no_appointment_count
    ws["A6"] = "Date Range"
    ws["B6"] = f"{start_str} to {end_str}"

    for row in range(2, 7):
        style_cell(ws[f"A{row}"])
        style_cell(ws[f"B{row}"])

    ws.column_dimensions["A"].width = 28
    ws.column_dimensions["B"].width = 18


def main():
    print("\nSchedule vs Reschedule Report (IPD Booking Patients)")
    print("Date format: DD-MM-YYYY")

    while True:
        start_str = input("Enter START date (DD-MM-YYYY): ").strip()
        start_date = parse_date(start_str)
        if start_date:
            break
        print("Invalid format. Example: 01-02-2026")

    while True:
        end_str = input("Enter END date (DD-MM-YYYY): ").strip()
        end_date = parse_date(end_str)
        if not end_date:
            print("Invalid format. Example: 21-02-2026")
            continue
        if end_date < start_date:
            print("End date must be >= start date.")
            continue
        break

    print("\nFetching IPD booking patients and appointment status...")
    df = fetch_schedule_vs_reschedule(start_date, end_date)
    print(f"Found {len(df)} IPD booking patients")

    wb = Workbook()
    ws_summary = wb.active
    ws_summary.title = "Summary"
    write_summary(ws_summary, df, start_str, end_str)

    ws_detail = wb.create_sheet("Schedule vs Reschedule", 1)
    write_sheet(ws_detail, df)

    base_file_name = f"Schedule_vs_Reschedule_{start_str}_to_{end_str}.xlsx"
    file_name = base_file_name
    try:
        wb.save(file_name)
    except PermissionError:
        timestamp = datetime.now().strftime("%H%M%S")
        file_name = f"Schedule_vs_Reschedule_{start_str}_to_{end_str}_{timestamp}.xlsx"
        wb.save(file_name)
        print("\nBase file was locked/open, saved with timestamp suffix instead.")

    print(f"\nReport generated: {os.path.abspath(file_name)}")


if __name__ == "__main__":
    main()
