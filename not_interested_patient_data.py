import os
from datetime import datetime, timedelta

import pandas as pd
import psycopg2
from dotenv import load_dotenv

load_dotenv()


def get_db_connection():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        port=os.getenv("DB_PORT", "5432"),
    )


def parse_date(value):
    return datetime.strptime(value, "%d-%m-%Y").date()


def ask_date_range():
    while True:
        try:
            start_date = parse_date(input("Enter START date (DD-MM-YYYY): ").strip())
            end_date = parse_date(input("Enter END date (DD-MM-YYYY): ").strip())
        except ValueError:
            print("Invalid date format. Use DD-MM-YYYY.")
            continue

        if end_date < start_date:
            print("End date must be >= start date.")
            continue

        return start_date, end_date


def fetch_not_interested_data(start_date, end_date):
    query = """
    WITH base AS (
        SELECT
            va.visit_id,
            va.patient_id,
            va.action_type AS task_type,
            CASE
                WHEN va.workflow_status = 'visited' THEN 'visited'
                WHEN va.workflow_status = 'booking' THEN 'booking'
                WHEN va.workflow_status = 'cost_help' THEN 'cost_help'
                WHEN va.workflow_status = 'insurance_loan_pending' THEN 'insurance_loan_pending'
                WHEN va.workflow_status = 'waiting_for_doctor_reports' THEN 'waiting_for_doctor_reports'
                WHEN va.workflow_status = 'fitness_awaited' THEN 'fitness_awaited'
                WHEN va.workflow_status = 'on_medications' THEN 'on_medications'
                WHEN va.workflow_status = 'second_opinion' THEN 'second_opinion'
                WHEN va.workflow_status = 'follow_up' THEN 'follow_up'
                WHEN va.workflow_status = 'not_interested' THEN 'not_interested'
                WHEN va.workflow_status = 'new'
                     AND va.workflow_secondary_status = 'couldnt_reach' THEN 'not_connected'
                ELSE 'pending'
            END AS status,
            CASE
                WHEN va.workflow_status = 'visited' THEN 1
                WHEN va.workflow_status = 'booking' THEN 2
                WHEN va.workflow_status = 'cost_help' THEN 3
                WHEN va.workflow_status = 'insurance_loan_pending' THEN 4
                WHEN va.workflow_status = 'waiting_for_doctor_reports' THEN 5
                WHEN va.workflow_status = 'fitness_awaited' THEN 6
                WHEN va.workflow_status = 'on_medications' THEN 7
                WHEN va.workflow_status = 'second_opinion' THEN 8
                WHEN va.workflow_status = 'follow_up' THEN 9
                WHEN va.workflow_status = 'not_interested' THEN 10
                WHEN va.workflow_status = 'new'
                     AND va.workflow_secondary_status = 'couldnt_reach' THEN 11
                ELSE 12
            END AS priority,
            va.created_at
        FROM public.visits_actions va
        INNER JOIN public.patient_visits pv ON va.visit_id = pv.id
        WHERE va.action_type IN (
            'ip_admission',
            'obstetrics',
            'radiology_test',
            'lab_test',
            'follow_up',
            'referral',
            'medication'
        )
          AND va.workflow_status <> 'not_advised'
          AND pv.visit_date >= (
              (%s::date::timestamp AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
          )
          AND pv.visit_date < (
              (%s::date::timestamp AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC')
          )
    ),
    patient_level_tasks AS (
        SELECT DISTINCT ON (b.patient_id, b.task_type)
            b.visit_id,
            b.patient_id,
            b.task_type,
            b.status,
            b.created_at
        FROM base b
        WHERE b.task_type IN ('ip_admission', 'obstetrics')
        ORDER BY b.patient_id, b.task_type, b.priority, b.created_at DESC
    ),
    visit_level_tasks AS (
        SELECT DISTINCT ON (b.visit_id, b.task_type)
            b.visit_id,
            b.patient_id,
            b.task_type,
            b.status,
            b.created_at
        FROM base b
        WHERE b.task_type IN ('radiology_test', 'lab_test', 'follow_up', 'referral', 'medication')
        ORDER BY b.visit_id, b.task_type, b.priority, b.created_at DESC
    ),
    final_tasks AS (
        SELECT * FROM patient_level_tasks
        UNION ALL
        SELECT * FROM visit_level_tasks
    )
    SELECT
        ch.id AS call_history_id,
        ch.created_at::date AS call_date,
        ch.patient_id,
        COALESCE(pa.clinical_summary->'meta'->>'patient_id', pa.uhid) AS uhid,
        pa.client_uhid AS client_uhid,
        pa.name,
        pa.age,
        pa.gender,
        pa.phone,
        ch.remarks,
        pv.department,
        pv.doctor_name,
        (pv.visit_date AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS visit_date_ist,
        ch.call_status,
        ch.call_reason,
        ch.created_by_id,
        u.first_name AS agent_first_name,
        sa.action_id AS selected_action_id,
        va.action_type,
        va.status AS visit_action_status,
        va.workflow_id,
        va.workflow_type,
        ch.meta_data
    FROM public.call_history ch
    LEFT JOIN LATERAL (
        SELECT jsonb_array_elements_text(ch.meta_data->'selected_actions') AS action_id
    ) sa ON ch.meta_data ? 'selected_actions'
    LEFT JOIN public.visits_actions va
        ON va.id::text = sa.action_id
    LEFT JOIN public.patient_visits pv
        ON pv.id = va.visit_id
    LEFT JOIN public.patients pa
        ON pa.id = ch.patient_id
    LEFT JOIN public.users u
        ON u.id = ch.created_by_id
    WHERE ch.patient_id IN (
        SELECT DISTINCT t.patient_id
        FROM final_tasks t
        WHERE
            CASE
            WHEN t.status IN (
                'cost_help',
                'insurance_loan_pending',
                'waiting_for_doctor_reports',
                'fitness_awaited',
                'on_medications',
                'second_opinion'
            ) THEN 'follow_up'
            ELSE t.status
            END = 'not_interested'
    )
      AND (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
    ORDER BY ch.patient_id, ch.id, sa.action_id;
    """

    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            end_date_exclusive = end_date + timedelta(days=1)
            cur.execute(
                query,
                (start_date, end_date_exclusive, start_date, end_date),
            )
            rows = cur.fetchall()
            columns = [desc[0] for desc in cur.description]
        return pd.DataFrame(rows, columns=columns)
    finally:
        conn.close()


def prepare_for_excel(df):
    clean_df = df.copy()

    for col in clean_df.select_dtypes(include=["datetimetz"]).columns:
        clean_df[col] = clean_df[col].dt.tz_localize(None)

    for col in clean_df.columns:
        if clean_df[col].dtype == "object":
            clean_df[col] = clean_df[col].apply(
                lambda x: x.tz_localize(None)
                if isinstance(x, pd.Timestamp) and x.tzinfo is not None
                else x
            )

    return clean_df


def main():
    print("Not Interested Patient Data Extractor")
    print("Date format: DD-MM-YYYY")

    start_date, end_date = ask_date_range()
    df = fetch_not_interested_data(start_date, end_date)

    if df.empty:
        print("No records found for the selected date range.")
        return

    output_file = (
        f"Not_Interested_Patients_{start_date.strftime('%d-%m-%Y')}_"
        f"to_{end_date.strftime('%d-%m-%Y')}.xlsx"
    )

    if os.path.exists(output_file):
        output_file = (
            f"Not_Interested_Patients_{start_date.strftime('%d-%m-%Y')}_"
            f"to_{end_date.strftime('%d-%m-%Y')}_{datetime.now().strftime('%H%M%S')}.xlsx"
        )

    export_df = prepare_for_excel(df)
    unique_patients_df = export_df.drop_duplicates(subset=["patient_id"], keep="first")
    workflow_type_series = export_df["workflow_type"].fillna("").astype(str).str.lower()
    opd_df = export_df[workflow_type_series == "opd"].copy()
    ipd_df = export_df[workflow_type_series == "ipd"].copy()

    with pd.ExcelWriter(output_file, engine="openpyxl") as writer:
        export_df.to_excel(writer, index=False, sheet_name="All Not Interested")
        unique_patients_df.to_excel(
            writer, index=False, sheet_name="Unique Patients"
        )
        opd_df.to_excel(writer, index=False, sheet_name="OPD Patients")
        ipd_df.to_excel(writer, index=False, sheet_name="IPD Patients")

    print(f"Total rows: {len(export_df)}")
    print(f"Unique patients: {export_df['patient_id'].nunique()}")
    print(f"Output file: {output_file}")


if __name__ == "__main__":
    main()

