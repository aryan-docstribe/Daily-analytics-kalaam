import os
from datetime import datetime

import pandas as pd
import psycopg2
from dotenv import load_dotenv
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

load_dotenv()

COLORS = {
    "dark_blue": "1F4E78",
    "light_blue": "D6E4F5",
    "light_blue_2": "D9E2F3",
    "peach": "FCE4D6",
    "green": "70AD47",
    "light_green": "C6E0B4",
    "red": "C00000",
    "white": "FFFFFF",
    "black": "000000",
}

L2_USER_IDS = {
    "5oyms7zoVub9ItIp24O02Br3KLk2",
    "DiO4ADDVHQNMvk6J7qBsMbte9293",
    "t9PhlPUuLlP2MlVO0PbH7hKNCQq1",
    "jvx0QCUiE2PEdBCrgspc8ofhim83",
}
ARF_ACTIONS = ["Admission", "Radiology", "Follow Up"]
ARF_ACTION_KEYS = {"ip_admission", "radiology_test", "follow_up"}


def get_db_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        port=os.getenv("DB_PORT", 5432),
    )


def validate_date(date_str):
    try:
        return datetime.strptime(date_str, "%d-%m-%Y")
    except ValueError:
        return None


def apply_cell_style(cell, bg_color=None, font_color="000000", bold=False, align_h="left", align_v="center"):
    if bg_color:
        cell.fill = PatternFill(start_color=bg_color, end_color=bg_color, fill_type="solid")
    cell.font = Font(name="Calibri", size=11, bold=bold, color=font_color)
    cell.alignment = Alignment(horizontal=align_h, vertical=align_v, wrap_text=True)
    cell.border = Border(
        left=Side(style="thin", color="000000"),
        right=Side(style="thin", color="000000"),
        top=Side(style="thin", color="000000"),
        bottom=Side(style="thin", color="000000"),
    )


def _safe_pct(numerator, denominator):
    return int(((numerator / denominator) * 100) + 0.5) if denominator else 0


def _normalize_call_status(value):
    return str(value or "").strip().lower().replace("-", "_").replace(" ", "_")


def _normalize_call_reason(value):
    v = str(value or "").strip().lower().replace("-", "_").replace(" ", "_")
    mapping = {
        "visited": "visited",
        "completed": "visited",
        "booked": "booking",
        "booking_done": "booking",
        "booking": "booking",
        "followup": "follow_up",
        "follow_up": "follow_up",
        "notinterested": "not_interested",
        "not_interested": "not_interested",
        "radiology": "radiology_test",
        "radiology_test": "radiology_test",
        "admission": "ip_admission",
        "ip_admission": "ip_admission",
    }
    return mapping.get(v, v)


def _resolve_engagement_bucket(call_reason, workflow_status, workflow_secondary_status):
    reason = _normalize_call_reason(call_reason)
    status = _normalize_call_reason(workflow_status)
    secondary = _normalize_call_reason(workflow_secondary_status)
    allowed = {"visited", "booking", "follow_up", "not_interested"}

    if reason in allowed:
        return reason
    if status in allowed:
        return status
    if secondary == "not_interested":
        return "not_interested"
    return "follow_up"


def _normalize_action_name(action_key):
    mapping = {
        "ip_admission": "Admission",
        "radiology_test": "Radiology",
        "follow_up": "Follow Up",
    }
    return mapping.get(action_key, str(action_key or "").replace("_", " ").title())


def fetch_filtered_engagement_data(start_date, end_date, level):
    conn = get_db_connection()
    try:
        query = """
        WITH filtered_users AS (
            SELECT
                u.id,
                COALESCE(NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''), 'Unknown') AS counsellor_name
            FROM public.users u
            WHERE (
                %s = 'L2' AND u.id = ANY(%s::text[])
            ) OR (
                %s = 'L1' AND u.id <> ALL(%s::text[])
            )
        )
        SELECT
            ch.id AS call_history_id,
            ch.patient_id,
            ch.created_by_id,
            fu.counsellor_name,
            (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date AS call_date,
            ch.call_status,
            ch.call_reason,
            ch.meta_data,
            sa.action_id AS selected_action_id,
            va.action_type,
            va.status AS visit_action_status,
            va.workflow_status,
            va.workflow_secondary_status,
            va.follow_up_date,
            va.created_at AS action_created_at
        FROM public.call_history ch
        INNER JOIN filtered_users fu
            ON fu.id = ch.created_by_id
        LEFT JOIN LATERAL (
            SELECT jsonb_array_elements_text(ch.meta_data->'selected_actions') AS action_id
        ) sa
            ON ch.meta_data ? 'selected_actions'
        LEFT JOIN public.visits_actions va
            ON va.id::text = sa.action_id
        WHERE (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
        ORDER BY fu.counsellor_name, ch.patient_id, ch.id, sa.action_id
        """

        df = pd.read_sql(
            query,
            conn,
            params=(level, list(L2_USER_IDS), level, list(L2_USER_IDS), start_date, end_date),
        )
        return df
    finally:
        conn.close()


def calculate_overall_metrics(df):
    arf_df = df[df["action_type"].isin(ARF_ACTION_KEYS)].copy() if not df.empty else pd.DataFrame()

    if arf_df.empty:
        metrics = {
            "Unique Patient Outreach": 0,
            "Total Patient Educated (Connected)": 0,
            "Not Connected": 0,
        }
        action_metrics = {
            action: {
                "Unique Patients Outreached": 0,
                "Unique Patients Educated (Connected)": 0,
                "Connected %": 0,
                "Not Connected": 0,
                "Not Connected %": 0,
                "Completed": 0,
                "Bookings": 0,
                "Care Impact Rate": 0,
                "Follow Up": 0,
                "Not Interested": 0,
            }
            for action in ARF_ACTIONS
        }
        return metrics, action_metrics, 0, 0

    work_df = arf_df.copy()
    work_df["call_status_norm"] = work_df["call_status"].apply(_normalize_call_status)
    work_df["resolved_bucket"] = work_df.apply(
        lambda r: _resolve_engagement_bucket(
            r.get("call_reason"), r.get("workflow_status"), r.get("workflow_secondary_status")
        ),
        axis=1,
    )

    latest_patient_day_df = (
        work_df.sort_values(["patient_id", "call_date", "call_history_id"], ascending=[True, True, False])
        .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
    )

    total_outreach = int(work_df["patient_id"].nunique())
    total_connected = int(
        latest_patient_day_df[latest_patient_day_df["call_status_norm"] == "connected"]["patient_id"].nunique()
    )
    total_not_connected = max(0, total_outreach - total_connected)

    metrics = {
        "Unique Patient Outreach": total_outreach,
        "Total Patient Educated (Connected)": total_connected,
        "Not Connected": total_not_connected,
    }

    action_metrics = {}
    priority_map = {"visited": 1, "booking": 2, "follow_up": 3, "not_interested": 4}
    for action_name in ARF_ACTIONS:
        action_key = {
            "Admission": "ip_admission",
            "Radiology": "radiology_test",
            "Follow Up": "follow_up",
        }[action_name]
        action_df = work_df[work_df["action_type"] == action_key].copy()

        if action_df.empty:
            action_metrics[action_name] = {
                "Unique Patients Outreached": 0,
                "Unique Patients Educated (Connected)": 0,
                "Connected %": 0,
                "Not Connected": 0,
                "Not Connected %": 0,
                "Completed": 0,
                "Bookings": 0,
                "Care Impact Rate": 0,
                "Follow Up": 0,
                "Not Interested": 0,
            }
            continue

        action_df["priority"] = action_df["resolved_bucket"].map(priority_map).fillna(99)
        priority_df = (
            action_df.sort_values(["patient_id", "call_date", "priority", "call_history_id"], ascending=[True, True, True, False])
            .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
        )
        latest_action_df = (
            action_df.sort_values(["patient_id", "call_date", "call_history_id"], ascending=[True, True, False])
            .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
        )

        outreach = int(priority_df["patient_id"].nunique())
        connected = int(latest_action_df[latest_action_df["call_status_norm"] == "connected"]["patient_id"].nunique())
        not_connected = max(0, outreach - connected)
        connected_priority_df = priority_df[priority_df["call_status_norm"] == "connected"]

        completed = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "visited"]["patient_id"].nunique())
        bookings = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "booking"]["patient_id"].nunique())
        follow_up = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "follow_up"]["patient_id"].nunique())
        not_interested = int(
            connected_priority_df[connected_priority_df["resolved_bucket"] == "not_interested"]["patient_id"].nunique()
        )

        action_metrics[action_name] = {
            "Unique Patients Outreached": outreach,
            "Unique Patients Educated (Connected)": connected,
            "Connected %": _safe_pct(connected, outreach),
            "Not Connected": not_connected,
            "Not Connected %": _safe_pct(not_connected, outreach),
            "Completed": completed,
            "Bookings": bookings,
            "Care Impact Rate": _safe_pct(completed + bookings, connected),
            "Follow Up": follow_up,
            "Not Interested": not_interested,
        }

    return metrics, action_metrics, _safe_pct(total_connected, total_outreach), _safe_pct(total_not_connected, total_outreach)


def build_counsellor_metrics(df):
    arf_df = df[df["action_type"].isin(ARF_ACTION_KEYS)].copy() if not df.empty else pd.DataFrame()

    if arf_df.empty:
        return {}

    work_df = arf_df.copy()
    work_df["call_status_norm"] = work_df["call_status"].apply(_normalize_call_status)
    work_df["resolved_bucket"] = work_df.apply(
        lambda r: _resolve_engagement_bucket(
            r.get("call_reason"), r.get("workflow_status"), r.get("workflow_secondary_status")
        ),
        axis=1,
    )
    work_df["action_name"] = work_df["action_type"].apply(_normalize_action_name)
    work_df["priority"] = work_df["resolved_bucket"].map({"visited": 1, "booking": 2, "follow_up": 3, "not_interested": 4}).fillna(99)
    metrics_by_agent = {}
    for agent in sorted(work_df["counsellor_name"].dropna().unique().tolist()):
        agent_df = work_df[work_df["counsellor_name"] == agent].copy()
        latest_agent = (
            agent_df.sort_values(["patient_id", "call_date", "call_history_id"], ascending=[True, True, False])
            .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
        )
        outreach = int(latest_agent["patient_id"].nunique())
        connected = int(latest_agent[latest_agent["call_status_norm"] == "connected"]["patient_id"].nunique())
        not_connected = max(0, outreach - connected)

        action_metrics = {}
        for action_name in ARF_ACTIONS:
            action_df = agent_df[agent_df["action_name"] == action_name].copy()
            if action_df.empty:
                action_metrics[action_name] = {
                    "outreach": 0,
                    "connected": 0,
                    "connected_pct": 0,
                    "not_connected": 0,
                    "not_connected_pct": 0,
                    "completed": 0,
                    "bookings": 0,
                    "care_impact_rate": 0,
                    "follow_up": 0,
                    "not_interested": 0,
                }
                continue

            priority_df = (
                action_df.sort_values(["patient_id", "call_date", "priority", "call_history_id"], ascending=[True, True, True, False])
                .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
            )
            latest_action_df = (
                action_df.sort_values(["patient_id", "call_date", "call_history_id"], ascending=[True, True, False])
                .drop_duplicates(subset=["patient_id", "call_date"], keep="first")
            )
            connected_priority_df = priority_df[priority_df["call_status_norm"] == "connected"]

            a_outreach = int(priority_df["patient_id"].nunique())
            a_connected = int(latest_action_df[latest_action_df["call_status_norm"] == "connected"]["patient_id"].nunique())
            a_not_connected = max(0, a_outreach - a_connected)

            completed = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "visited"]["patient_id"].nunique())
            bookings = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "booking"]["patient_id"].nunique())
            follow_up = int(connected_priority_df[connected_priority_df["resolved_bucket"] == "follow_up"]["patient_id"].nunique())
            not_interested = int(
                connected_priority_df[connected_priority_df["resolved_bucket"] == "not_interested"]["patient_id"].nunique()
            )

            action_metrics[action_name] = {
                "outreach": a_outreach,
                "connected": a_connected,
                "connected_pct": _safe_pct(a_connected, a_outreach),
                "not_connected": a_not_connected,
                "not_connected_pct": _safe_pct(a_not_connected, a_outreach),
                "completed": completed,
                "bookings": bookings,
                "care_impact_rate": _safe_pct(completed + bookings, a_connected),
                "follow_up": follow_up,
                "not_interested": not_interested,
            }

        metrics_by_agent[agent] = {
            "outreach": outreach,
            "connected": connected,
            "connected_pct": _safe_pct(connected, outreach),
            "not_connected": not_connected,
            "not_connected_pct": _safe_pct(not_connected, outreach),
            "actions": action_metrics,
        }

    return metrics_by_agent


def create_patient_engagement_sheet(wb, metrics, action_metrics, connected_pct, not_connected_pct, end_date, level):
    ws = wb.create_sheet("Patient Engagement")
    ws.merge_cells("A1:E1")
    ws["A1"] = f"Patient Engagement Performance ({end_date.strftime('%d %b')}) - {level}"
    apply_cell_style(ws["A1"], bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")

    rows = [
        ("Unique Patient Outreach", metrics["Unique Patient Outreach"], None),
        ("Total Patient Educated (Connected)", f"{metrics['Total Patient Educated (Connected)']} ({connected_pct}%)", COLORS["light_blue_2"]),
        ("Not Connected", f"{metrics['Not Connected']} ({not_connected_pct}%)", COLORS["peach"]),
    ]

    row = 2
    for label, value, color in rows:
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
        ws.merge_cells(start_row=row, start_column=3, end_row=row, end_column=5)
        ws.cell(row=row, column=1, value=label)
        ws.cell(row=row, column=3, value=value)
        apply_cell_style(ws.cell(row=row, column=1), bg_color=color, bold=True, align_h="center")
        apply_cell_style(ws.cell(row=row, column=2), bg_color=color)
        apply_cell_style(ws.cell(row=row, column=3), bg_color=color, bold=True, align_h="center")
        apply_cell_style(ws.cell(row=row, column=4), bg_color=color)
        apply_cell_style(ws.cell(row=row, column=5), bg_color=color)
        row += 1

    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
    ws.cell(row=row, column=1, value="Action Type")
    apply_cell_style(ws.cell(row=row, column=1), bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
    apply_cell_style(ws.cell(row=row, column=2), bg_color=COLORS["dark_blue"])
    for col, action_name in enumerate(ARF_ACTIONS, start=3):
        ws.cell(row=row, column=col, value=action_name)
        apply_cell_style(ws.cell(row=row, column=col), bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
    row += 1

    metric_rows = [
        ("Unique Patients Outreached", "Unique Patients Outreached", None, False),
        ("Unique Patients Educated (Connected)", "Unique Patients Educated (Connected)", COLORS["light_blue_2"], True),
        ("Not Connected", "Not Connected", COLORS["peach"], True),
    ]
    for label, key, color, with_pct in metric_rows:
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=2)
        ws.cell(row=row, column=1, value=label)
        apply_cell_style(ws.cell(row=row, column=1), bg_color=color, align_h="center")
        apply_cell_style(ws.cell(row=row, column=2), bg_color=color)
        for col, action_name in enumerate(ARF_ACTIONS, start=3):
            val = action_metrics[action_name][key]
            if with_pct:
                pct_key = "Connected %" if key == "Unique Patients Educated (Connected)" else "Not Connected %"
                display = f"{val} ({action_metrics[action_name][pct_key]}%)"
            else:
                display = val
            ws.cell(row=row, column=col, value=display)
            apply_cell_style(ws.cell(row=row, column=col), bg_color=color, align_h="center")
        row += 1

    start_connected_row = row
    connected_rows = [
        ("Completed", "Completed", COLORS["light_green"], COLORS["black"], False),
        ("Bookings", "Bookings", COLORS["light_green"], COLORS["black"], False),
        ("Care Impact Rate", "Care Impact Rate", COLORS["green"], COLORS["white"], True),
        ("Follow Up", "Follow Up", COLORS["light_blue_2"], COLORS["black"], False),
        ("Not Interested", "Not Interested", COLORS["red"], COLORS["white"], False),
    ]
    for label, key, color, font_color, is_pct in connected_rows:
        ws.cell(row=row, column=2, value=label)
        apply_cell_style(ws.cell(row=row, column=2), bg_color=color, font_color=font_color, bold=True, align_h="center")
        for col, action_name in enumerate(ARF_ACTIONS, start=3):
            val = action_metrics[action_name][key]
            ws.cell(row=row, column=col, value=f"{val}%" if is_pct else val)
            apply_cell_style(ws.cell(row=row, column=col), bg_color=color, font_color=font_color, bold=is_pct, align_h="center")
        row += 1

    ws.merge_cells(start_row=start_connected_row, start_column=1, end_row=row - 1, end_column=1)
    ws.cell(row=start_connected_row, column=1, value="Connected\nOpportunities")
    apply_cell_style(ws.cell(row=start_connected_row, column=1), bold=True, align_h="center", align_v="center")

    for col, width in {"A": 22, "B": 28, "C": 16, "D": 16, "E": 16}.items():
        ws.column_dimensions[col].width = width


def create_counsellor_wise_sheet(wb, metrics_by_agent, start_date, end_date, level):
    ws = wb.create_sheet("Counsellor Wise")
    agents = list(metrics_by_agent.keys())
    total_cols = max(5, 1 + (len(agents) * 3))

    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=total_cols)
    ws["A1"] = f"Patient Engagement Performance (counsellor-wise) ({start_date.strftime('%d %b')} - {end_date.strftime('%d %b')}) - {level}"
    apply_cell_style(ws["A1"], bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")

    if not agents:
        ws["A3"] = "No counsellor data found for selected filters."
        apply_cell_style(ws["A3"], align_h="left")
        ws.column_dimensions["A"].width = 80
        return

    ws["A2"] = "Counsellor"
    apply_cell_style(ws["A2"], bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
    col = 2
    for agent in agents:
        ws.merge_cells(start_row=2, start_column=col, end_row=2, end_column=col + 2)
        ws.cell(row=2, column=col, value=agent)
        apply_cell_style(ws.cell(row=2, column=col), bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
        apply_cell_style(ws.cell(row=2, column=col + 1), bg_color=COLORS["dark_blue"])
        apply_cell_style(ws.cell(row=2, column=col + 2), bg_color=COLORS["dark_blue"])
        col += 3

    summary_rows = [
        ("Unique Patients Outreached", None, "outreach", False),
        ("Unique Patients Educated\n(Connected)", COLORS["light_blue_2"], "connected", True),
        ("Not Connected", COLORS["peach"], "not_connected", True),
    ]
    row = 3
    for label, color, key, with_pct in summary_rows:
        ws.cell(row=row, column=1, value=label)
        apply_cell_style(ws.cell(row=row, column=1), bg_color=color, bold=True, align_h="center")
        col = 2
        for agent in agents:
            ws.merge_cells(start_row=row, start_column=col, end_row=row, end_column=col + 2)
            value = metrics_by_agent[agent][key]
            if with_pct:
                pct_key = "connected_pct" if key == "connected" else "not_connected_pct"
                display = f"{value} ({metrics_by_agent[agent][pct_key]}%)"
            else:
                display = value
            ws.cell(row=row, column=col, value=display)
            apply_cell_style(ws.cell(row=row, column=col), bg_color=color, bold=True, align_h="center")
            apply_cell_style(ws.cell(row=row, column=col + 1), bg_color=color)
            apply_cell_style(ws.cell(row=row, column=col + 2), bg_color=color)
            col += 3
        row += 1

    ws["A6"] = "Action Type"
    apply_cell_style(ws["A6"], bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
    col = 2
    for _agent in agents:
        for action in ARF_ACTIONS:
            ws.cell(row=6, column=col, value=action)
            apply_cell_style(ws.cell(row=6, column=col), bg_color=COLORS["dark_blue"], font_color=COLORS["white"], bold=True, align_h="center")
            col += 1

    action_rows = [
        ("Unique Patients Outreached", "outreach", None, False),
        ("Unique Patients Educated\n(Connected)", "connected", COLORS["light_blue_2"], True),
        ("Not Connected", "not_connected", COLORS["peach"], True),
        ("Completed", "completed", COLORS["light_green"], False),
        ("Bookings", "bookings", COLORS["light_green"], False),
        ("Care Impact Rate", "care_impact_rate", COLORS["green"], True),
        ("Follow Up", "follow_up", COLORS["light_blue_2"], False),
        ("Not Interested", "not_interested", COLORS["red"], False),
    ]

    row = 7
    for label, key, color, with_pct in action_rows:
        ws.cell(row=row, column=1, value=label)
        font_color = COLORS["white"] if key in {"care_impact_rate", "not_interested"} else COLORS["black"]
        apply_cell_style(ws.cell(row=row, column=1), bg_color=color, font_color=font_color, bold=True, align_h="center")
        col = 2
        for agent in agents:
            for action in ARF_ACTIONS:
                value = metrics_by_agent[agent]["actions"][action][key]
                if with_pct and key in {"connected", "not_connected"}:
                    pct_key = "connected_pct" if key == "connected" else "not_connected_pct"
                    display = f"{value} ({metrics_by_agent[agent]['actions'][action][pct_key]}%)"
                elif with_pct and key == "care_impact_rate":
                    display = f"{value}%"
                else:
                    display = value
                ws.cell(row=row, column=col, value=display)
                apply_cell_style(ws.cell(row=row, column=col), bg_color=color, font_color=font_color, bold=with_pct and key == "care_impact_rate", align_h="center")
                col += 1
        row += 1

    ws.column_dimensions["A"].width = 30
    for col_idx in range(2, total_cols + 1):
        ws.column_dimensions[get_column_letter(col_idx)].width = 15


def prompt_inputs():
    while True:
        start_date_str = input("Enter START date (DD-MM-YYYY): ").strip()
        start_date = validate_date(start_date_str)
        if start_date:
            break
        print("Invalid date format. Use DD-MM-YYYY.")

    while True:
        end_date_str = input("Enter END date (DD-MM-YYYY): ").strip()
        end_date = validate_date(end_date_str)
        if end_date and end_date >= start_date:
            break
        print("Invalid end date. Use DD-MM-YYYY and keep it >= start date.")

    while True:
        level = input("Select level (L1/L2): ").strip().upper()
        if level in {"L1", "L2"}:
            break
        print("Invalid level. Enter L1 or L2.")

    return start_date.date(), end_date.date(), level


def main():
    print("\n" + "=" * 90)
    print("YASHODA PATIENT ENGAGEMENT REPORT".center(90))
    print("=" * 90 + "\n")

    start_date, end_date, level = prompt_inputs()

    print(f"Fetching data for {level} from {start_date.strftime('%d-%m-%Y')} to {end_date.strftime('%d-%m-%Y')}...")
    engagement_df = fetch_filtered_engagement_data(start_date, end_date, level)
    print(f"Fetched {len(engagement_df)} mapped engagement rows")

    metrics, action_metrics, connected_pct, not_connected_pct = calculate_overall_metrics(engagement_df)
    counsellor_metrics = build_counsellor_metrics(engagement_df)

    wb = Workbook()
    wb.remove(wb.active)
    create_patient_engagement_sheet(wb, metrics, action_metrics, connected_pct, not_connected_pct, end_date, level)
    create_counsellor_wise_sheet(wb, counsellor_metrics, start_date, end_date, level)

    reports_dir = "reports"
    if not os.path.exists(reports_dir):
        os.makedirs(reports_dir)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = os.path.join(
        reports_dir,
        f"Yashoda_Patient_Engagement_{level}_{start_date.strftime('%d-%m-%Y')}_to_{end_date.strftime('%d-%m-%Y')}_{timestamp}.xlsx",
    )
    wb.save(filename)

    print("\nReport generated successfully.")
    print(f"File saved: {filename}")
    print(f"Sheets: {', '.join(wb.sheetnames)}")


if __name__ == "__main__":
    main()
