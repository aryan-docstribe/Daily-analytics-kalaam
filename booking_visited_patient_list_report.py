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


def fetch_booking_patient_lists(start_date, end_date):
    query = """
    WITH calls_in_range AS (
        SELECT
            ch.id,
            ch.patient_id,
            LOWER(COALESCE(ch.call_status, '')) AS call_status,
            LOWER(COALESCE(ch.call_reason, '')) AS call_reason,
            ch.created_at,
            (ch.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS created_at_ist
        FROM public.call_history ch
        WHERE (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
    ),
    connected_counts AS (
        SELECT
            patient_id,
            COUNT(*) FILTER (WHERE call_status = 'connected') AS connected_calls
        FROM calls_in_range
        GROUP BY patient_id
    ),
    booking_visited_candidates AS (
        SELECT
            c.patient_id,
            c.call_reason,
            c.created_at,
            c.created_at_ist
        FROM calls_in_range c
        WHERE c.call_status = 'connected'
          AND c.call_reason IN ('booking', 'visited')
    ),
    booking_patient_latest AS (
        SELECT DISTINCT ON (b.patient_id)
            b.patient_id,
            b.call_reason,
            b.created_at_ist,
            cc.connected_calls
        FROM booking_visited_candidates b
        INNER JOIN connected_counts cc
            ON cc.patient_id = b.patient_id
        WHERE cc.connected_calls >= 2
        ORDER BY b.patient_id, b.created_at DESC
    ),
    first_connected_overall AS (
        SELECT
            ch.patient_id,
            LOWER(COALESCE(ch.call_reason, '')) AS call_reason,
            ch.created_at,
            ROW_NUMBER() OVER (
                PARTITION BY ch.patient_id
                ORDER BY ch.created_at ASC
            ) AS rn
        FROM public.call_history ch
        WHERE LOWER(COALESCE(ch.call_status, '')) = 'connected'
    ),
    first_call_visited AS (
        SELECT
            f.patient_id,
            f.created_at
        FROM first_connected_overall f
        WHERE f.rn = 1
          AND f.call_reason = 'visited'
          AND (f.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
    )
    SELECT
        'booking_patient' AS report_type,
        p.uhid,
        b.patient_id,
        p.name AS patient_name,
        COALESCE(
            NULLIF(TRIM(pv.department), ''),
            NULLIF(TRIM(dep.name), ''),
            'Unknown'
        ) AS department,
        COALESCE(
            NULLIF(TRIM(pv.doctor_name), ''),
            NULLIF(TRIM(d.name), ''),
            'Unknown'
        ) AS doctor_name,
        INITCAP(b.call_reason) AS status,
        b.connected_calls,
        b.created_at_ist
    FROM booking_patient_latest b
    LEFT JOIN public.patients p
        ON p.id = b.patient_id
    LEFT JOIN LATERAL (
        SELECT pv1.*
        FROM public.patient_visits pv1
        WHERE pv1.patient_id = b.patient_id
        ORDER BY pv1.visit_date DESC
        LIMIT 1
    ) pv ON TRUE
    LEFT JOIN public.doctors d
        ON d.id = pv.doctor_id
    LEFT JOIN public.departments dep
        ON dep.id = d.department_id

    UNION ALL

    SELECT
        'first_call_visited' AS report_type,
        p.uhid,
        f.patient_id,
        p.name AS patient_name,
        COALESCE(
            NULLIF(TRIM(pv.department), ''),
            NULLIF(TRIM(dep.name), ''),
            'Unknown'
        ) AS department,
        COALESCE(
            NULLIF(TRIM(pv.doctor_name), ''),
            NULLIF(TRIM(d.name), ''),
            'Unknown'
        ) AS doctor_name,
        'Visited' AS status,
        1 AS connected_calls,
        (f.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS created_at_ist
    FROM first_call_visited f
    LEFT JOIN public.patients p
        ON p.id = f.patient_id
    LEFT JOIN LATERAL (
        SELECT pv1.*
        FROM public.patient_visits pv1
        WHERE pv1.patient_id = f.patient_id
        ORDER BY pv1.visit_date DESC
        LIMIT 1
    ) pv ON TRUE
    LEFT JOIN public.doctors d
        ON d.id = pv.doctor_id
    LEFT JOIN public.departments dep
        ON dep.id = d.department_id
    ORDER BY created_at_ist DESC, patient_name ASC;
    """

    conn = get_db_connection()
    try:
        df = pd.read_sql(query, conn, params=(start_date, end_date, start_date, end_date))
    finally:
        conn.close()

    if df.empty:
        empty_cols = [
            "uhid",
            "patient_id",
            "patient_name",
            "department",
            "doctor_name",
            "status",
            "connected_calls",
            "created_at_ist",
        ]
        return pd.DataFrame(columns=empty_cols), pd.DataFrame(columns=empty_cols)

    booking_df = (
        df[df["report_type"] == "booking_patient"]
        .drop(columns=["report_type"])
        .reset_index(drop=True)
    )
    first_call_df = (
        df[df["report_type"] == "first_call_visited"]
        .drop(columns=["report_type"])
        .reset_index(drop=True)
    )
    return booking_df, first_call_df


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


def write_sheet(ws, title, df):
    columns = ["S. No", "UHID", "patient_id", "patient name", "department", "doctor name", "status", "connected calls", "created_at"]
    ws.title = title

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
                str(row.patient_id),
                row.patient_name,
                row.department,
                row.doctor_name,
                row.status,
                int(row.connected_calls) if pd.notna(row.connected_calls) else "",
                row.created_at_ist.strftime("%d-%m-%Y %H:%M:%S") if pd.notna(row.created_at_ist) else "",
            ]
            for col_idx, value in enumerate(values, start=1):
                ws.cell(row=i + 1, column=col_idx, value=value)
                style_cell(ws.cell(row=i + 1, column=col_idx))

    widths = [8, 18, 38, 28, 22, 28, 14, 16, 22]
    for idx, width in enumerate(widths, start=1):
        ws.column_dimensions[chr(64 + idx)].width = width


def main():
    print("\nBooking Patient Report")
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

    print("\nFetching booking patient lists...")
    booking_patients_df, first_call_visited_df = fetch_booking_patient_lists(start_date, end_date)
    print(f"Found {len(booking_patients_df)} booking/visited patients with >=2 connected calls")
    print(f"Found {len(first_call_visited_df)} patients whose first connected call is visited")

    wb = Workbook()
    default_sheet = wb.active
    wb.remove(default_sheet)

    ws1 = wb.create_sheet("Booking Patient", 0)
    write_sheet(ws1, "Booking Patient", booking_patients_df)

    ws2 = wb.create_sheet("First Call Visited", 1)
    write_sheet(ws2, "First Call Visited", first_call_visited_df)

    ws0 = wb.create_sheet("Summary", 0)
    ws0["A1"] = "Metric"
    ws0["B1"] = "Count"
    style_header(ws0["A1"])
    style_header(ws0["B1"])
    ws0["A2"] = "Booking/Visited Patients (Connected Calls >= 2)"
    ws0["B2"] = len(booking_patients_df)
    ws0["A3"] = "First Connected Call = Visited"
    ws0["B3"] = len(first_call_visited_df)
    ws0["A4"] = "Date Range"
    ws0["B4"] = f"{start_str} to {end_str}"
    for row in range(2, 5):
        style_cell(ws0[f"A{row}"])
        style_cell(ws0[f"B{row}"])
    ws0.column_dimensions["A"].width = 35
    ws0.column_dimensions["B"].width = 18

    base_file_name = f"Booking_Patient_List_{start_str}_to_{end_str}.xlsx"
    file_name = base_file_name
    try:
        wb.save(file_name)
    except PermissionError:
        timestamp = datetime.now().strftime("%H%M%S")
        file_name = f"Booking_Patient_List_{start_str}_to_{end_str}_{timestamp}.xlsx"
        wb.save(file_name)
        print("\nBase file was locked/open, saved with timestamp suffix instead.")

    print(f"\nReport generated: {os.path.abspath(file_name)}")


if __name__ == "__main__":
    main()
