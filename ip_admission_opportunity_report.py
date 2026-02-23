import os
from datetime import datetime

import psycopg2
from dotenv import load_dotenv
from tabulate import tabulate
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


def fetch_ip_admission_metrics(start_dt, end_dt):
    query = """
    WITH base AS (
        SELECT
            va.id,
            va.patient_id,
            va.action_type AS task_type,
            va.created_at,
            CASE
                WHEN va.workflow_status = 'visited' THEN 'visited'
                WHEN va.workflow_status = 'booking' THEN 'booking'
                WHEN va.workflow_status = 'completed' THEN 'completed'
                WHEN va.workflow_status = 'not_interested' THEN 'not_interested'
                WHEN va.workflow_status = 'new' AND va.workflow_secondary_status IN ('couldnt_reach', 'couldnt_reach_patient') THEN 'not_connected'
                WHEN va.workflow_status = 'new' THEN 'pending'
                ELSE 'connected'
            END AS final_status,
            CASE
                WHEN va.workflow_status = 'visited' THEN 1
                WHEN va.workflow_status = 'booking' THEN 2
                WHEN va.workflow_status = 'completed' THEN 3
                WHEN va.workflow_status = 'not_interested' THEN 4
                WHEN va.workflow_status = 'new' AND va.workflow_secondary_status IN ('couldnt_reach', 'couldnt_reach_patient') THEN 5
                WHEN va.workflow_status = 'new' THEN 6
                ELSE 7
            END AS priority
        FROM public.visits_actions va
        INNER JOIN public.patient_visits pv ON va.visit_id = pv.id
        INNER JOIN public.patients p ON va.patient_id = p.id
        WHERE va.action_type = 'ip_admission'
          AND p.is_active = true
          AND va.workflow_status <> 'not_advised'
          AND pv.visit_date >= (TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
          AND pv.visit_date <= (TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
    ),
    dedup AS (
        SELECT DISTINCT ON (patient_id, task_type)
            patient_id,
            task_type,
            final_status,
            created_at
        FROM base
        ORDER BY patient_id, task_type, priority, created_at DESC
    )
    SELECT
        COUNT(*) AS total_opportunities,
        COUNT(DISTINCT patient_id) AS total_prescriptions,
        COUNT(*) FILTER (WHERE final_status <> 'pending') AS attempted,
        COUNT(*) FILTER (WHERE final_status NOT IN ('pending', 'not_connected')) AS connected,
        COUNT(*) FILTER (WHERE final_status = 'visited') AS visited,
        COUNT(*) FILTER (WHERE final_status = 'booking') AS booking,
        COUNT(*) FILTER (WHERE final_status = 'completed') AS completed,
        COUNT(*) FILTER (WHERE final_status = 'not_interested') AS closed,
        COUNT(*) FILTER (WHERE final_status = 'not_connected') AS not_connected,
        COUNT(*) FILTER (WHERE final_status = 'pending') AS pending
    FROM dedup;
    """

    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute(query, (start_dt, end_dt))
        row = cur.fetchone()
        return {
            "total_opportunities": row[0] or 0,
            "total_prescriptions": row[1] or 0,
            "attempted": row[2] or 0,
            "connected": row[3] or 0,
            "visited": row[4] or 0,
            "booking": row[5] or 0,
            "completed": row[6] or 0,
            "closed": row[7] or 0,
            "not_connected": row[8] or 0,
            "pending": row[9] or 0,
        }
    finally:
        cur.close()
        conn.close()


def fetch_agent_wise_breakup(start_dt, end_dt):
    query = """
    WITH base AS (
        SELECT
            va.patient_id,
            va.agent_id,
            va.action_type AS task_type,
            va.created_at,
            CASE
                WHEN va.workflow_status = 'visited' THEN 'visited'
                WHEN va.workflow_status = 'booking' THEN 'booking'
                WHEN va.workflow_status = 'completed' THEN 'completed'
                WHEN va.workflow_status = 'not_interested' THEN 'not_interested'
                WHEN va.workflow_status = 'new' AND va.workflow_secondary_status IN ('couldnt_reach', 'couldnt_reach_patient') THEN 'not_connected'
                WHEN va.workflow_status = 'new' THEN 'pending'
                ELSE 'connected'
            END AS final_status,
            CASE
                WHEN va.workflow_status = 'visited' THEN 1
                WHEN va.workflow_status = 'booking' THEN 2
                WHEN va.workflow_status = 'completed' THEN 3
                WHEN va.workflow_status = 'not_interested' THEN 4
                WHEN va.workflow_status = 'new' AND va.workflow_secondary_status IN ('couldnt_reach', 'couldnt_reach_patient') THEN 5
                WHEN va.workflow_status = 'new' THEN 6
                ELSE 7
            END AS priority
        FROM public.visits_actions va
        INNER JOIN public.patient_visits pv ON va.visit_id = pv.id
        INNER JOIN public.patients p ON va.patient_id = p.id
        WHERE va.action_type = 'ip_admission'
          AND p.is_active = true
          AND va.workflow_status <> 'not_advised'
          AND pv.visit_date >= (TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
          AND pv.visit_date <= (TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
    ),
    dedup AS (
        SELECT DISTINCT ON (patient_id, task_type)
            patient_id,
            task_type,
            agent_id,
            final_status,
            created_at
        FROM base
        ORDER BY patient_id, task_type, priority, created_at DESC
    )
    SELECT
        COALESCE(d.agent_id, 'unassigned') AS agent_id,
        COALESCE(u.first_name, 'Unassigned') AS first_name,
        COUNT(*) AS total_opportunities,
        COUNT(DISTINCT d.patient_id) AS total_prescriptions,
        COUNT(*) FILTER (WHERE d.final_status <> 'pending') AS attempted,
        COUNT(*) FILTER (WHERE d.final_status NOT IN ('pending', 'not_connected')) AS connected,
        COUNT(*) FILTER (WHERE d.final_status = 'visited') AS visited,
        COUNT(*) FILTER (WHERE d.final_status = 'booking') AS booking,
        COUNT(*) FILTER (WHERE d.final_status = 'completed') AS completed,
        COUNT(*) FILTER (WHERE d.final_status = 'not_interested') AS closed,
        COUNT(*) FILTER (WHERE d.final_status = 'not_connected') AS not_connected,
        COUNT(*) FILTER (WHERE d.final_status = 'pending') AS pending
    FROM dedup d
    LEFT JOIN public.users u ON u.id = d.agent_id
    GROUP BY COALESCE(d.agent_id, 'unassigned'), COALESCE(u.first_name, 'Unassigned')
    ORDER BY total_opportunities DESC, first_name ASC;
    """

    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute(query, (start_dt, end_dt))
        rows = cur.fetchall()
        return [
            {
                "agent_id": row[0],
                "first_name": row[1],
                "total_opportunities": row[2] or 0,
                "total_prescriptions": row[3] or 0,
                "attempted": row[4] or 0,
                "connected": row[5] or 0,
                "visited": row[6] or 0,
                "booking": row[7] or 0,
                "completed": row[8] or 0,
                "closed": row[9] or 0,
                "not_connected": row[10] or 0,
                "pending": row[11] or 0,
            }
            for row in rows
        ]
    finally:
        cur.close()
        conn.close()


def pct(part, total):
    if total <= 0:
        return 0
    return int(((part / total) * 100) + 0.5)


def print_report(metrics, start_str, end_str):
    total = metrics["total_opportunities"]
    attempted = metrics["attempted"]
    connected = metrics["connected"]
    visited = metrics["visited"]
    booking = metrics["booking"]
    completed = metrics["completed"]
    closed = metrics["closed"]
    not_connected = metrics["not_connected"]
    pending = metrics["pending"]

    conversion = 0
    if connected > 0:
        conversion = int((((completed + booking) / connected) * 100) + 0.5)

    rows = [
        ["Total Opportunities", total],
        ["Total Prescriptions (Unique patient_id)", metrics["total_prescriptions"]],
        ["Attempted", f"{attempted} ({pct(attempted, total)}%)"],
        ["Connected", f"{connected} ({pct(connected, attempted)}%)"],
        ["Visited after Bookings", f"{visited} ({pct(visited, connected)}%)"],
        ["Future Bookings", f"{booking} ({pct(booking, connected)}%)"],
        ["Conversion ((Completed+Booking)/Connected)", f"{conversion}%"],
        ["Closed (not_interested)", f"{closed} ({pct(closed, connected)}%)"],
        ["Not Connected", not_connected],
        ["Pending", pending],
    ]

    print("\n" + "=" * 86)
    print("IP ADMISSION OPPORTUNITIES REPORT")
    print(f"Date-Time Range (IST): {start_str} to {end_str}")
    print("Filters: task_type = ip_admission, is_active = true")
    print("=" * 86)
    print(tabulate(rows, headers=["Metric", "Value"], tablefmt="grid"))
    print()


def print_agent_wise_breakup(agent_breakup):
    rows = []
    for item in agent_breakup:
        conversion = 0
        if item["connected"] > 0:
            conversion = int((((item["completed"] + item["booking"]) / item["connected"]) * 100) + 0.5)
        rows.append([
            item["agent_id"],
            item["first_name"],
            item["total_opportunities"],
            item["total_prescriptions"],
            f"{item['attempted']} ({pct(item['attempted'], item['total_opportunities'])}%)",
            f"{item['connected']} ({pct(item['connected'], item['attempted'])}%)",
            f"{item['visited']} ({pct(item['visited'], item['connected'])}%)",
            f"{item['booking']} ({pct(item['booking'], item['connected'])}%)",
            f"{conversion}%",
            f"{item['closed']} ({pct(item['closed'], item['connected'])}%)",
            item["not_connected"],
            item["pending"],
        ])

    print("=" * 86)
    print("AGENT-WISE IP ADMISSION BREAKUP")
    print("=" * 86)
    print(tabulate(
        rows,
        headers=[
            "Agent ID", "First Name", "Total Opportunities", "Total Prescriptions",
            "Attempted", "Connected", "Visited", "Future Bookings",
            "Conversion", "Closed", "Not Connected", "Pending"
        ],
        tablefmt="grid",
    ))
    print()


def apply_style(cell, fill=None, bold=False, font_color="000000", align="center"):
    if fill:
        cell.fill = PatternFill(start_color=fill, end_color=fill, fill_type="solid")
    cell.font = Font(name="Calibri", size=11, bold=bold, color=font_color)
    cell.alignment = Alignment(horizontal=align, vertical="center", wrap_text=True)
    thin = Side(style="thin", color="000000")
    cell.border = Border(left=thin, right=thin, top=thin, bottom=thin)


def write_summary_card(ws, start_row, title, metrics):
    total = metrics["total_opportunities"]
    attempted = metrics["attempted"]
    connected = metrics["connected"]
    visited = metrics["visited"]
    booking = metrics["booking"]
    completed = metrics.get("completed", 0)
    closed = metrics["closed"]
    not_connected = metrics["not_connected"]
    pending = metrics["pending"]

    attempted_pct = pct(attempted, total)
    connected_pct = pct(connected, attempted)
    visited_pct = pct(visited, connected)
    booking_pct = pct(booking, connected)
    conversion = int((((completed + booking) / connected) * 100) + 0.5) if connected > 0 else 0
    closed_pct = pct(closed, connected)

    ws.column_dimensions["A"].width = 48
    ws.column_dimensions["B"].width = 14
    ws.column_dimensions["C"].width = 10

    row_heights = {
        0: 30, 1: 28, 2: 28, 3: 28, 4: 28, 5: 28, 6: 54, 7: 32, 8: 28, 9: 24
    }
    for rel, h in row_heights.items():
        ws.row_dimensions[start_row + rel].height = h

    ws.merge_cells(f"A{start_row}:C{start_row}")
    ws[f"A{start_row}"] = title
    apply_style(ws[f"A{start_row}"], fill="0E5A74", bold=True, font_color="FFFFFF")
    ws[f"A{start_row}"].font = Font(name="Calibri", size=16, bold=True, color="FFFFFF")

    ws.merge_cells(f"A{start_row+1}:B{start_row+1}")
    ws[f"A{start_row+1}"] = "Total Opportunities"
    ws[f"C{start_row+1}"] = total
    apply_style(ws[f"A{start_row+1}"], fill="E6E6E6", bold=True)
    apply_style(ws[f"C{start_row+1}"], fill="E6E6E6", bold=True)

    ws.merge_cells(f"A{start_row+2}:B{start_row+2}")
    ws[f"A{start_row+2}"] = "Attempted"
    ws[f"C{start_row+2}"] = f"{attempted} ({attempted_pct}%)"
    apply_style(ws[f"A{start_row+2}"], fill="E6E6E6", bold=True)
    apply_style(ws[f"C{start_row+2}"], fill="E6E6E6", bold=True)

    ws.merge_cells(f"A{start_row+3}:B{start_row+3}")
    ws[f"A{start_row+3}"] = "Connected"
    ws[f"C{start_row+3}"] = f"{connected} ({connected_pct}%)"
    apply_style(ws[f"A{start_row+3}"], fill="E6E6E6", bold=True)
    apply_style(ws[f"C{start_row+3}"], fill="E6E6E6", bold=True)

    ws[f"A{start_row+4}"] = "Visited after Bookings"
    ws[f"B{start_row+4}"] = visited
    ws[f"C{start_row+4}"] = f"{visited_pct}%"
    apply_style(ws[f"A{start_row+4}"], fill="C6E0B4")
    apply_style(ws[f"B{start_row+4}"], fill="C6E0B4")
    apply_style(ws[f"C{start_row+4}"], fill="C6E0B4")

    ws[f"A{start_row+5}"] = "Future Bookings"
    ws[f"B{start_row+5}"] = booking
    ws[f"C{start_row+5}"] = f"{booking_pct}%"
    apply_style(ws[f"A{start_row+5}"], fill="C6E0B4")
    apply_style(ws[f"B{start_row+5}"], fill="C6E0B4")
    apply_style(ws[f"C{start_row+5}"], fill="C6E0B4")

    ws.merge_cells(f"A{start_row+6}:B{start_row+6}")
    ws[f"A{start_row+6}"] = "Conversion\n((Visited+Bookings) / Connected\nPatients)"
    ws[f"C{start_row+6}"] = f"{conversion}%"
    apply_style(ws[f"A{start_row+6}"], fill="4EA72E", bold=True, font_color="FFFFFF")
    apply_style(ws[f"C{start_row+6}"], fill="4EA72E", bold=True, font_color="FFFFFF")
    ws[f"A{start_row+6}"].font = Font(name="Calibri", size=12, bold=True, color="FFFFFF")
    ws[f"C{start_row+6}"].font = Font(name="Calibri", size=14, bold=True, color="FFFFFF")

    ws[f"A{start_row+7}"] = "Closed"
    ws[f"B{start_row+7}"] = closed
    ws[f"C{start_row+7}"] = f"{closed_pct}%"
    apply_style(ws[f"A{start_row+7}"], fill="C00000", bold=True, font_color="FFFFFF")
    apply_style(ws[f"B{start_row+7}"], fill="C00000", bold=True, font_color="FFFFFF")
    apply_style(ws[f"C{start_row+7}"], fill="C00000", bold=True, font_color="FFFFFF")
    ws[f"A{start_row+7}"].font = Font(name="Calibri", size=13, bold=True, color="FFFFFF")

    ws.merge_cells(f"A{start_row+8}:B{start_row+8}")
    ws[f"A{start_row+8}"] = "Not Connected"
    ws[f"C{start_row+8}"] = not_connected
    apply_style(ws[f"A{start_row+8}"], fill="FCE4D6")
    apply_style(ws[f"C{start_row+8}"], fill="FCE4D6")

    ws.merge_cells(f"A{start_row+9}:B{start_row+9}")
    ws[f"A{start_row+9}"] = "Pending"
    ws[f"C{start_row+9}"] = pending
    apply_style(ws[f"A{start_row+9}"], fill="FFF69B")
    apply_style(ws[f"C{start_row+9}"], fill="FFF69B")


def export_to_excel(metrics, agent_breakup, start_str, end_str):
    wb = Workbook()
    ws = wb.active
    ws.title = "IP Admission"
    write_summary_card(ws, 1, "IP Admission Opportunities", metrics)

    agent_ws = wb.create_sheet("Agent Breakup")
    agent_ws.column_dimensions["A"].width = 40
    agent_ws.column_dimensions["B"].width = 24
    agent_ws.column_dimensions["C"].width = 22

    agent_ws["A1"] = "Agent ID"
    agent_ws["B1"] = "First Name"
    agent_ws["C1"] = "Total Opportunities"
    agent_ws["D1"] = "Total Prescriptions"
    agent_ws["E1"] = "Attempted"
    agent_ws["F1"] = "Connected"
    agent_ws["G1"] = "Visited"
    agent_ws["H1"] = "Future Bookings"
    agent_ws["I1"] = "Conversion"
    agent_ws["J1"] = "Closed"
    agent_ws["K1"] = "Not Connected"
    agent_ws["L1"] = "Pending"
    for col in "ABCDEFGHIJKL":
        apply_style(agent_ws[f"{col}1"], fill="0E5A74", bold=True, font_color="FFFFFF")

    for col, width in {
        "D": 20, "E": 18, "F": 18, "G": 16, "H": 18, "I": 14, "J": 16, "K": 18, "L": 14
    }.items():
        agent_ws.column_dimensions[col].width = width

    row_num = 2
    total_agent_opps = 0
    total_agent_prescriptions = 0
    total_attempted = 0
    total_connected = 0
    total_visited = 0
    total_booking = 0
    total_completed = 0
    total_closed = 0
    total_not_connected = 0
    total_pending = 0
    for item in agent_breakup:
        conversion = 0
        if item["connected"] > 0:
            conversion = int((((item["completed"] + item["booking"]) / item["connected"]) * 100) + 0.5)
        agent_ws[f"A{row_num}"] = item["agent_id"]
        agent_ws[f"B{row_num}"] = item["first_name"]
        agent_ws[f"C{row_num}"] = item["total_opportunities"]
        agent_ws[f"D{row_num}"] = item["total_prescriptions"]
        agent_ws[f"E{row_num}"] = f"{item['attempted']} ({pct(item['attempted'], item['total_opportunities'])}%)"
        agent_ws[f"F{row_num}"] = f"{item['connected']} ({pct(item['connected'], item['attempted'])}%)"
        agent_ws[f"G{row_num}"] = f"{item['visited']} ({pct(item['visited'], item['connected'])}%)"
        agent_ws[f"H{row_num}"] = f"{item['booking']} ({pct(item['booking'], item['connected'])}%)"
        agent_ws[f"I{row_num}"] = f"{conversion}%"
        agent_ws[f"J{row_num}"] = f"{item['closed']} ({pct(item['closed'], item['connected'])}%)"
        agent_ws[f"K{row_num}"] = item["not_connected"]
        agent_ws[f"L{row_num}"] = item["pending"]
        for col in "ABCDEFGHIJKL":
            align = "left" if col in ("A", "B") else "center"
            apply_style(agent_ws[f"{col}{row_num}"], fill="E6E6E6", align=align)
        total_agent_opps += item["total_opportunities"]
        total_agent_prescriptions += item["total_prescriptions"]
        total_attempted += item["attempted"]
        total_connected += item["connected"]
        total_visited += item["visited"]
        total_booking += item["booking"]
        total_completed += item["completed"]
        total_closed += item["closed"]
        total_not_connected += item["not_connected"]
        total_pending += item["pending"]
        row_num += 1

    agent_ws[f"A{row_num}"] = "TOTAL"
    agent_ws.merge_cells(f"A{row_num}:B{row_num}")
    agent_ws[f"C{row_num}"] = total_agent_opps
    agent_ws[f"D{row_num}"] = total_agent_prescriptions
    agent_ws[f"E{row_num}"] = f"{total_attempted} ({pct(total_attempted, total_agent_opps)}%)"
    agent_ws[f"F{row_num}"] = f"{total_connected} ({pct(total_connected, total_attempted)}%)"
    agent_ws[f"G{row_num}"] = f"{total_visited} ({pct(total_visited, total_connected)}%)"
    agent_ws[f"H{row_num}"] = f"{total_booking} ({pct(total_booking, total_connected)}%)"
    agent_ws[f"I{row_num}"] = f"{int((((total_completed + total_booking) / total_connected) * 100) + 0.5) if total_connected > 0 else 0}%"
    agent_ws[f"J{row_num}"] = f"{total_closed} ({pct(total_closed, total_connected)}%)"
    agent_ws[f"K{row_num}"] = total_not_connected
    agent_ws[f"L{row_num}"] = total_pending
    for col in "ABCDEFGHIJKL":
        apply_style(agent_ws[f"{col}{row_num}"], fill="4EA72E", bold=True, font_color="FFFFFF")

    for item in agent_breakup:
        safe_name = item["first_name"] if item["first_name"] else "Unassigned"
        safe_name = "".join(ch for ch in safe_name if ch not in r'[]:*?/\\')
        sheet_name = f"Agent - {safe_name}"[:31]
        if sheet_name in wb.sheetnames:
            sheet_name = f"{sheet_name[:28]}..."
        aws = wb.create_sheet(sheet_name)
        write_summary_card(
            aws,
            1,
            f"IP Admission Opportunities - {item['first_name']}",
            item,
        )

    filename = f"IP_Admission_Opportunities_{start_str}_to_{end_str}.xlsx"
    try:
        wb.save(filename)
        return filename
    except PermissionError:
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        fallback = f"IP_Admission_Opportunities_{start_str}_to_{end_str}_{ts}.xlsx"
        wb.save(fallback)
        return fallback


def main():
    print("\nIP Admission Opportunity Analyzer")
    print("Enter date in format: DD-MM-YYYY")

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
            print("Invalid format. Example: 17-02-2026")
            continue
        if end_dt < start_dt:
            print("End date must be >= start date.")
            continue
        break

    start_dt_str = f"{start_dt.strftime('%Y-%m-%d')} 00:00:00"
    end_dt_str = f"{end_dt.strftime('%Y-%m-%d')} 23:59:59"

    metrics = fetch_ip_admission_metrics(
        start_dt_str,
        end_dt_str,
    )
    agent_breakup = fetch_agent_wise_breakup(
        start_dt_str,
        end_dt_str,
    )
    print_report(metrics, start_str, end_str)
    print_agent_wise_breakup(agent_breakup)
    file_name = export_to_excel(metrics, agent_breakup, start_str, end_str)
    print(f"Excel exported: {file_name}")


if __name__ == "__main__":
    main()
