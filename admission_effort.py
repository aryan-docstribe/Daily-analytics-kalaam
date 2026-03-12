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


def fetch_admission_effort_data(start_date, end_date):
    query = """
    WITH base AS (
        SELECT
            va.visit_id,
            va.patient_id,
            va.agent_id,
            va.action_type AS task_type,
            va.workflow_type,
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
        INNER JOIN public.patient_visits pv
            ON va.visit_id = pv.id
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
            b.workflow_type,
            b.agent_id,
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
            b.workflow_type,
            b.agent_id,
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
    ),
    final_enriched AS (
        SELECT
            t.visit_id,
            t.patient_id,
            t.task_type,
            t.workflow_type,
            t.agent_id,
            t.status,
            t.created_at,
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
            END AS final_status
        FROM final_tasks t
    )
    ,
    latest_visited_per_patient AS (
        SELECT *
        FROM (
            SELECT
                f.*,
                ROW_NUMBER() OVER (
                    PARTITION BY f.patient_id
                    ORDER BY f.created_at DESC, f.visit_id DESC
                ) AS rn
            FROM final_enriched f
            WHERE f.final_status = 'visited'
        ) x
        WHERE x.rn = 1
    )
    SELECT
        f.patient_id,
        p.client_uhid,
        p.phone,
        pv.department,
        pv.doctor_name,
        vc.call_reason,
        cc.connected_calls_before_visited AS no_of_calls_connected_before_visited,
        (vc.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS call_date_ist,
        f.task_type,
        f.workflow_type,
        COALESCE(NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''), 'Unknown') AS agent_name,
        (pv.visit_date AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS visit_date_ist,
        (f.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS final_action_date_ist
    FROM latest_visited_per_patient f
    LEFT JOIN public.patient_visits pv
        ON f.visit_id = pv.id
    LEFT JOIN public.patients p
        ON f.patient_id = p.id
    LEFT JOIN public.users u
        ON f.agent_id = u.id
    LEFT JOIN LATERAL (
        SELECT
            ch.created_at,
            LOWER(COALESCE(ch.call_reason, '')) AS call_reason
        FROM public.call_history ch
        WHERE ch.patient_id = f.patient_id
          AND LOWER(COALESCE(ch.call_status, '')) = 'connected'
          AND LOWER(COALESCE(ch.call_reason, '')) = 'visited'
          AND ch.created_at <= f.created_at
        ORDER BY ch.created_at DESC, ch.id DESC
        LIMIT 1
    ) vc ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            COUNT(*)::int AS connected_calls_before_visited
        FROM public.call_history ch2
        WHERE ch2.patient_id = f.patient_id
          AND LOWER(COALESCE(ch2.call_status, '')) = 'connected'
          AND ch2.created_at < vc.created_at
    ) cc ON TRUE
    WHERE vc.created_at IS NOT NULL
    ORDER BY visit_date_ist DESC, f.patient_id, f.task_type;
    """

    conn = get_db_connection()
    try:
        end_date_exclusive = end_date + timedelta(days=1)
        return pd.read_sql(query, conn, params=(start_date, end_date_exclusive))
    finally:
        conn.close()


def prepare_for_excel(df):
    clean_df = df.copy()
    for col in clean_df.select_dtypes(include=["datetimetz"]).columns:
        clean_df[col] = clean_df[col].dt.tz_localize(None)
    return clean_df


def main():
    print("Admission Effort Extractor")
    print("Date format: DD-MM-YYYY")

    start_date, end_date = ask_date_range()
    df = fetch_admission_effort_data(start_date, end_date)

    if df.empty:
        print("No records found for the selected date range.")
        return

    output_file = (
        f"Admission_Effort_{start_date.strftime('%d-%m-%Y')}_"
        f"to_{end_date.strftime('%d-%m-%Y')}.xlsx"
    )
    if os.path.exists(output_file):
        output_file = (
            f"Admission_Effort_{start_date.strftime('%d-%m-%Y')}_"
            f"to_{end_date.strftime('%d-%m-%Y')}_{datetime.now().strftime('%H%M%S')}.xlsx"
        )

    export_df = prepare_for_excel(df)
    one_call_df = export_df[
        export_df["no_of_calls_connected_before_visited"].fillna(0).astype(int) == 1
    ].copy()
    two_plus_calls_df = export_df[
        export_df["no_of_calls_connected_before_visited"].fillna(0).astype(int) >= 2
    ].copy()

    with pd.ExcelWriter(output_file, engine="openpyxl") as writer:
        export_df.to_excel(writer, index=False, sheet_name="Admission Effort")
        two_plus_calls_df.to_excel(
            writer, index=False, sheet_name="Connected Calls >=2"
        )
        one_call_df.to_excel(writer, index=False, sheet_name="Connected Calls =1")

    print(f"Total rows: {len(export_df)}")
    print(f"Unique patients: {export_df['patient_id'].nunique()}")
    print(f"Connected calls >=2: {len(two_plus_calls_df)}")
    print(f"Connected calls =1: {len(one_call_df)}")
    print(f"Output file: {output_file}")


if __name__ == "__main__":
    main()
