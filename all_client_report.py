import os
from datetime import datetime

import psycopg2
from dotenv import load_dotenv
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

load_dotenv()

COLORS = {
    "dark_blue": "1F4E78",
    "mid_blue": "8FB1D1",
    "light_gray": "E6E6E6",
    "white": "FFFFFF",
}

THIN_BORDER = Border(
    left=Side(style="thin", color="000000"),
    right=Side(style="thin", color="000000"),
    top=Side(style="thin", color="000000"),
    bottom=Side(style="thin", color="000000"),
)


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


def safe_agent_name(first_name, last_name, fallback):
    full = f"{(first_name or '').strip()} {(last_name or '').strip()}".strip()
    if full:
        return full
    if fallback:
        return str(fallback)
    return "Unknown"


def fetch_center_agent_metrics(start_date, end_date, center_name=None):
    query = """
    WITH calls_base AS (
        SELECT
            ch.id AS call_id,
            ch.patient_id,
            (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date AS call_date,
            NULLIF(TRIM(c_pr.name), '') AS center_name,
            ch.created_by_id,
            u.first_name,
            u.last_name,
            LOWER(COALESCE(ch.call_status, '')) AS call_status,
            LOWER(COALESCE(ch.call_reason, '')) AS call_reason,
            CASE
                WHEN LOWER(COALESCE(ch.entity_type, '')) IN ('opd', 'ipd', 'camp', 'pdcm')
                    THEN LOWER(ch.entity_type)
                WHEN BOOL_OR(LOWER(COALESCE(va.workflow_type, '')) = 'ipd')
                    THEN 'ipd'
                WHEN BOOL_OR(LOWER(COALESCE(va.workflow_type, '')) = 'opd')
                    THEN 'opd'
                ELSE NULL
            END AS journey_type
        FROM public.call_history ch
        LEFT JOIN LATERAL (
            SELECT jsonb_array_elements_text(ch.meta_data->'selected_actions') AS action_id
        ) sa ON ch.meta_data ? 'selected_actions'
        LEFT JOIN public.visits_actions va
            ON va.id::text = sa.action_id
        LEFT JOIN public.patient_visits pv
            ON pv.id = va.visit_id
        LEFT JOIN public.prescriptions pr
            ON pr.id = pv.prescription_id
        LEFT JOIN public.centers c_pr
            ON c_pr.id = pr.center_id
        LEFT JOIN public.users u
            ON u.id = ch.created_by_id
        WHERE (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
          AND (
                %s IS NULL
                OR NULLIF(TRIM(c_pr.name), '') = %s
          )
        GROUP BY
            ch.id,
            ch.patient_id,
            (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date,
            NULLIF(TRIM(c_pr.name), ''),
            ch.created_by_id,
            u.first_name,
            u.last_name,
            LOWER(COALESCE(ch.call_status, '')),
            LOWER(COALESCE(ch.call_reason, '')),
            LOWER(COALESCE(ch.entity_type, ''))
    ),
    calls AS (
        SELECT *
        FROM calls_base
        WHERE journey_type IN ('opd', 'ipd', 'camp', 'pdcm')
          AND center_name IS NOT NULL
    ),
    patient_day_journey AS (
        SELECT
            center_name,
            created_by_id,
            first_name,
            last_name,
            patient_id,
            call_date,
            journey_type,
            BOOL_OR(call_status = 'connected') AS is_connected,
            BOOL_OR(call_reason = 'booking') AS has_booking,
            BOOL_OR(call_reason IN ('visited', 'completed')) AS has_visit
        FROM calls
        GROUP BY
            center_name,
            created_by_id,
            first_name,
            last_name,
            patient_id,
            call_date,
            journey_type
    ),
    call_agg AS (
        SELECT
            center_name,
            created_by_id,
            first_name,
            last_name,
            COUNT(*) AS total_outreach,
            COUNT(*) FILTER (WHERE is_connected) AS total_connected,

            COUNT(*) FILTER (WHERE journey_type = 'opd') AS opd_outreach,
            COUNT(*) FILTER (WHERE journey_type = 'opd' AND is_connected) AS opd_connected,
            COUNT(*) FILTER (WHERE journey_type = 'ipd') AS ipd_outreach,
            COUNT(*) FILTER (WHERE journey_type = 'ipd' AND is_connected) AS ipd_connected,
            COUNT(*) FILTER (WHERE journey_type = 'camp') AS camp_outreach,
            COUNT(*) FILTER (WHERE journey_type = 'camp' AND is_connected) AS camp_connected,
            COUNT(*) FILTER (WHERE journey_type = 'pdcm') AS pdcm_outreach,
            COUNT(*) FILTER (WHERE journey_type = 'pdcm' AND is_connected) AS pdcm_connected,

            COUNT(*) FILTER (WHERE journey_type = 'opd' AND is_connected AND has_booking) AS opd_bookings,
            COUNT(*) FILTER (WHERE journey_type = 'ipd' AND is_connected AND has_booking) AS ipd_bookings,
            COUNT(*) FILTER (WHERE journey_type = 'camp' AND is_connected AND has_booking) AS camp_bookings,
            COUNT(*) FILTER (WHERE journey_type = 'pdcm' AND is_connected AND has_booking) AS pdcm_bookings,

            COUNT(*) FILTER (WHERE journey_type = 'opd' AND is_connected AND has_visit) AS opd_visits,
            COUNT(*) FILTER (WHERE journey_type = 'ipd' AND is_connected AND has_visit) AS ipd_visits,
            COUNT(*) FILTER (WHERE journey_type = 'camp' AND is_connected AND has_visit) AS camp_visits,
            COUNT(*) FILTER (WHERE journey_type = 'pdcm' AND is_connected AND has_visit) AS pdcm_visits
        FROM patient_day_journey
        GROUP BY center_name, created_by_id, first_name, last_name
    ),
    rx_agg AS (
        SELECT
            NULLIF(TRIM(c.name), '') AS center_name,
            NULLIF(TRIM(p.uploaded_by), '') AS uploaded_by,
            COUNT(*) AS total_uploads
        FROM public.prescriptions p
        LEFT JOIN public.centers c ON c.id = p.center_id
        WHERE (p.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
          AND (%s IS NULL OR c.name = %s)
          AND NULLIF(TRIM(c.name), '') IS NOT NULL
        GROUP BY NULLIF(TRIM(c.name), ''), NULLIF(TRIM(p.uploaded_by), '')
    )
    SELECT
        COALESCE(ca.center_name, ra.center_name) AS center_name,
        ca.created_by_id,
        ca.first_name,
        ca.last_name,
        ra.uploaded_by,
        COALESCE(ra.total_uploads, 0) AS total_uploads,
        COALESCE(ca.total_outreach, 0) AS total_outreach,
        COALESCE(ca.total_connected, 0) AS total_connected,
        COALESCE(ca.opd_outreach, 0) AS opd_outreach,
        COALESCE(ca.opd_connected, 0) AS opd_connected,
        COALESCE(ca.ipd_outreach, 0) AS ipd_outreach,
        COALESCE(ca.ipd_connected, 0) AS ipd_connected,
        COALESCE(ca.camp_outreach, 0) AS camp_outreach,
        COALESCE(ca.camp_connected, 0) AS camp_connected,
        COALESCE(ca.pdcm_outreach, 0) AS pdcm_outreach,
        COALESCE(ca.pdcm_connected, 0) AS pdcm_connected,
        COALESCE(ca.opd_visits, 0) AS opd_visits,
        COALESCE(ca.camp_visits, 0) AS camp_visits,
        COALESCE(ca.ipd_visits, 0) AS ipd_visits,
        COALESCE(ca.pdcm_visits, 0) AS pdcm_visits,
        COALESCE(ca.opd_bookings, 0) AS opd_bookings,
        COALESCE(ca.camp_bookings, 0) AS camp_bookings,
        COALESCE(ca.ipd_bookings, 0) AS ipd_bookings,
        COALESCE(ca.pdcm_bookings, 0) AS pdcm_bookings
    FROM call_agg ca
    FULL OUTER JOIN rx_agg ra
      ON ra.center_name = ca.center_name
     AND (
        (ra.uploaded_by IS NOT NULL AND LOWER(ra.uploaded_by) = LOWER(TRIM(COALESCE(ca.first_name, '') || ' ' || COALESCE(ca.last_name, ''))))
        OR (ra.uploaded_by IS NOT NULL AND LOWER(ra.uploaded_by) = LOWER(COALESCE(ca.created_by_id, '')))
     )
    ORDER BY COALESCE(ca.center_name, ra.center_name), COALESCE(ca.first_name, ra.uploaded_by, 'Unknown');
    """

    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute(
            query,
            (
                start_date,
                end_date,
                center_name,
                center_name,
                start_date,
                end_date,
                center_name,
                center_name,
            ),
        )
        rows = cur.fetchall()
    finally:
        cur.close()
        conn.close()

    metrics_by_center = {}
    agent_rows = []

    for row in rows:
        center = row[0]
        if not center:
            continue
        agent = safe_agent_name(row[2], row[3], row[4] or row[1])

        record = {
            "center_name": center,
            "agent_name": agent,
            "total_uploads": int(row[5] or 0),
            "total_outreach": int(row[6] or 0),
            "total_connected": int(row[7] or 0),
            "opd_outreach": int(row[8] or 0),
            "opd_connected": int(row[9] or 0),
            "ipd_outreach": int(row[10] or 0),
            "ipd_connected": int(row[11] or 0),
            "camp_outreach": int(row[12] or 0),
            "camp_connected": int(row[13] or 0),
            "pdcm_outreach": int(row[14] or 0),
            "pdcm_connected": int(row[15] or 0),
            "opd_visits": int(row[16] or 0),
            "camp_visits": int(row[17] or 0),
            "ipd_visits": int(row[18] or 0),
            "pdcm_visits": int(row[19] or 0),
            "opd_bookings": int(row[20] or 0),
            "camp_bookings": int(row[21] or 0),
            "ipd_bookings": int(row[22] or 0),
            "pdcm_bookings": int(row[23] or 0),
        }
        agent_rows.append(record)

        if center not in metrics_by_center:
            metrics_by_center[center] = {
                "total_uploads": 0,
                "total_outreach": 0,
                "total_connected": 0,
                "opd_outreach": 0,
                "opd_connected": 0,
                "ipd_outreach": 0,
                "ipd_connected": 0,
                "camp_outreach": 0,
                "camp_connected": 0,
                "pdcm_outreach": 0,
                "pdcm_connected": 0,
                "opd_visits": 0,
                "camp_visits": 0,
                "ipd_visits": 0,
                "pdcm_visits": 0,
                "opd_bookings": 0,
                "camp_bookings": 0,
                "ipd_bookings": 0,
                "pdcm_bookings": 0,
                "allocated_to": "-",
                "_top_outreach": -1,
            }

        agg = metrics_by_center[center]
        for key in [
            "total_uploads",
            "total_outreach",
            "total_connected",
            "opd_outreach",
            "opd_connected",
            "ipd_outreach",
            "ipd_connected",
            "camp_outreach",
            "camp_connected",
            "pdcm_outreach",
            "pdcm_connected",
            "opd_visits",
            "camp_visits",
            "ipd_visits",
            "pdcm_visits",
            "opd_bookings",
            "camp_bookings",
            "ipd_bookings",
            "pdcm_bookings",
        ]:
            agg[key] += record[key]

        if record["total_outreach"] > agg["_top_outreach"]:
            agg["_top_outreach"] = record["total_outreach"]
            agg["allocated_to"] = agent

    for center in metrics_by_center.values():
        center.pop("_top_outreach", None)

    return metrics_by_center, agent_rows


def style_cell(cell, fill=None, bold=False, font_color="000000", align="center"):
    if fill:
        cell.fill = PatternFill(start_color=fill, end_color=fill, fill_type="solid")
    cell.font = Font(bold=bold, color=font_color)
    cell.alignment = Alignment(horizontal=align, vertical="center", wrap_text=True)
    cell.border = THIN_BORDER


def fmt_pair(a, b):
    if a == 0 and b == 0:
        return "-"
    pct = int(((b / a) * 100) + 0.5) if a > 0 else 0
    return f"{a} / {b}\n({pct}%)"


def build_summary_sheet(wb, metrics_by_center, title_date):
    ws = wb.active
    ws.title = "Client Summary"

    ws.merge_cells("A1:Q1")
    ws["A1"] = f"Client Reports - {title_date}"
    style_cell(ws["A1"], fill=COLORS["dark_blue"], bold=True, font_color=COLORS["white"])

    ws.merge_cells("A2:A3")
    ws.merge_cells("B2:B3")
    ws.merge_cells("C2:C3")
    ws.merge_cells("D2:G2")
    ws.merge_cells("H2:K2")
    ws.merge_cells("L2:O2")
    ws.merge_cells("Q2:Q3")

    ws["A2"] = "Client Name"
    ws["B2"] = "Total uploads"
    ws["C2"] = "Total\n(Outreach / conn)"
    ws["D2"] = "Outreach / Connected"
    ws["H2"] = "Visits"
    ws["L2"] = "Bookings"
    ws["Q2"] = "Alloted to:"

    headers3 = [
        "OPD\n(outreach / conn)", "Camp\n(outreach / conn)", "IPD\n(outreach / conn)", "PDCM\n(outreach / conn)",
        "OPD", "Camp", "IPD", "PDCM",
        "OPD", "Camp", "IPD", "PDCM",
    ]
    for idx, text in enumerate(headers3, start=4):
        ws.cell(row=3, column=idx).value = text

    for cell in ["A2", "B2", "C2", "D2", "H2", "L2", "Q2"]:
        style_cell(ws[cell], fill=COLORS["mid_blue"], bold=True)
    for col in range(4, 16):
        style_cell(ws.cell(row=3, column=col), fill=COLORS["mid_blue"], bold=True)

    row = 4
    for center_name in sorted(metrics_by_center.keys()):
        m = metrics_by_center[center_name]
        ws[f"A{row}"] = center_name
        ws[f"B{row}"] = m["total_uploads"]
        ws[f"C{row}"] = fmt_pair(m["total_outreach"], m["total_connected"])
        ws[f"D{row}"] = fmt_pair(m["opd_outreach"], m["opd_connected"])
        ws[f"E{row}"] = fmt_pair(m["camp_outreach"], m["camp_connected"])
        ws[f"F{row}"] = fmt_pair(m["ipd_outreach"], m["ipd_connected"])
        ws[f"G{row}"] = fmt_pair(m["pdcm_outreach"], m["pdcm_connected"])

        ws[f"H{row}"] = m["opd_visits"] if m["opd_visits"] else "-"
        ws[f"I{row}"] = m["camp_visits"] if m["camp_visits"] else "-"
        ws[f"J{row}"] = m["ipd_visits"] if m["ipd_visits"] else "-"
        ws[f"K{row}"] = m["pdcm_visits"] if m["pdcm_visits"] else "-"

        ws[f"L{row}"] = m["opd_bookings"] if m["opd_bookings"] else "-"
        ws[f"M{row}"] = m["camp_bookings"] if m["camp_bookings"] else "-"
        ws[f"N{row}"] = m["ipd_bookings"] if m["ipd_bookings"] else "-"
        ws[f"O{row}"] = m["pdcm_bookings"] if m["pdcm_bookings"] else "-"
        ws[f"Q{row}"] = m["allocated_to"]

        for c in range(1, 18):
            style_cell(ws.cell(row=row, column=c), fill=COLORS["light_gray"])
        row += 1

    widths = {
        "A": 20, "B": 13, "C": 14, "D": 14, "E": 14, "F": 14, "G": 14,
        "H": 10, "I": 10, "J": 10, "K": 10, "L": 10, "M": 10, "N": 10, "O": 10,
        "P": 2, "Q": 13,
    }
    for col, width in widths.items():
        ws.column_dimensions[col].width = width


def build_agent_sheet(wb, agent_rows, title_date):
    ws = wb.create_sheet("Agent Breakdown")

    headers = [
        "Center", "Agent", "Total Uploads", "Total Outreach", "Total Connected",
        "OPD (O/C)", "IPD (O/C)", "Camp (O/C)", "PDCM (O/C)",
        "OPD Visits", "IPD Visits", "Camp Visits", "PDCM Visits",
        "OPD Bookings", "IPD Bookings", "Camp Bookings", "PDCM Bookings",
    ]

    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=len(headers))
    ws["A1"] = f"Agent Wise Breakdown - {title_date}"
    style_cell(ws["A1"], fill=COLORS["dark_blue"], bold=True, font_color=COLORS["white"])

    for col, h in enumerate(headers, start=1):
        ws.cell(row=2, column=col, value=h)
        style_cell(ws.cell(row=2, column=col), fill=COLORS["mid_blue"], bold=True)

    row = 3
    for r in sorted(agent_rows, key=lambda x: (x["center_name"], x["agent_name"])):
        ws.cell(row=row, column=1, value=r["center_name"])
        ws.cell(row=row, column=2, value=r["agent_name"])
        ws.cell(row=row, column=3, value=r["total_uploads"])
        ws.cell(row=row, column=4, value=r["total_outreach"])
        ws.cell(row=row, column=5, value=r["total_connected"])
        ws.cell(row=row, column=6, value=fmt_pair(r["opd_outreach"], r["opd_connected"]))
        ws.cell(row=row, column=7, value=fmt_pair(r["ipd_outreach"], r["ipd_connected"]))
        ws.cell(row=row, column=8, value=fmt_pair(r["camp_outreach"], r["camp_connected"]))
        ws.cell(row=row, column=9, value=fmt_pair(r["pdcm_outreach"], r["pdcm_connected"]))
        ws.cell(row=row, column=10, value=r["opd_visits"])
        ws.cell(row=row, column=11, value=r["ipd_visits"])
        ws.cell(row=row, column=12, value=r["camp_visits"])
        ws.cell(row=row, column=13, value=r["pdcm_visits"])
        ws.cell(row=row, column=14, value=r["opd_bookings"])
        ws.cell(row=row, column=15, value=r["ipd_bookings"])
        ws.cell(row=row, column=16, value=r["camp_bookings"])
        ws.cell(row=row, column=17, value=r["pdcm_bookings"])

        for col in range(1, len(headers) + 1):
            style_cell(ws.cell(row=row, column=col), fill=COLORS["light_gray"])
        row += 1

    for i in range(1, len(headers) + 1):
        ws.column_dimensions[chr(64 + i)].width = 15
    ws.column_dimensions["A"].width = 18
    ws.column_dimensions["B"].width = 20


def save_report(start_dt, end_dt, center_name, metrics_by_center, agent_rows):
    wb = Workbook()
    title_date = end_dt.strftime("%d %b")

    build_summary_sheet(wb, metrics_by_center, title_date)
    build_agent_sheet(wb, agent_rows, title_date)

    center_slug = f"_{center_name.replace(' ', '_')}" if center_name else ""
    base_filename = (
        f"All_Client_Report{center_slug}_{start_dt.strftime('%d-%m-%Y')}_to_{end_dt.strftime('%d-%m-%Y')}.xlsx"
    )
    try:
        wb.save(base_filename)
        return base_filename
    except PermissionError:
        # File is likely open in Excel; save with timestamp fallback.
        timestamp = datetime.now().strftime("%H%M%S")
        fallback_filename = (
            f"All_Client_Report{center_slug}_{start_dt.strftime('%d-%m-%Y')}_to_"
            f"{end_dt.strftime('%d-%m-%Y')}_{timestamp}.xlsx"
        )
        wb.save(fallback_filename)
        return fallback_filename


def main():
    print("\nAll Client Report (Excel Export)")
    print("Date format: DD-MM-YYYY")

    while True:
        start_str = input("Enter START date (DD-MM-YYYY): ").strip()
        start_dt = parse_date(start_str)
        if start_dt:
            break
        print("Invalid format. Example: 01-02-2026")

    while True:
        end_str = input("Enter END date (DD-MM-YYYY): ").strip()
        end_dt = parse_date(end_str)
        if not end_dt:
            print("Invalid format. Example: 21-02-2026")
            continue
        if end_dt < start_dt:
            print("End date must be >= start date.")
            continue
        break

    center_name = input("Enter Center Name (optional, press Enter for all): ").strip()
    center_name = center_name if center_name else None

    metrics_by_center, agent_rows = fetch_center_agent_metrics(start_dt, end_dt, center_name)

    if not metrics_by_center:
        print("No records found for selected filters.")
        return

    out_file = save_report(start_dt, end_dt, center_name, metrics_by_center, agent_rows)
    print(f"\nExcel report generated: {out_file}")
    print(f"Centers: {len(metrics_by_center)} | Agent rows: {len(agent_rows)}")


if __name__ == "__main__":
    main()

