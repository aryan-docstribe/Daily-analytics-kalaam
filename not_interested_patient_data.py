import os
from datetime import datetime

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
    SELECT
        ch.id AS call_history_id,
        ch.created_at::date AS call_date,
        ch.patient_id,
        COALESCE(pa.clinical_summary->'meta'->>'patient_id', pa.uhid) AS uhid,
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
    WHERE
        LOWER(COALESCE(ch.call_reason, '')) = 'not_interested'
        AND (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
    ORDER BY
        ch.patient_id,
        ch.id,
        sa.action_id;
    """

    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(query, (start_date, end_date))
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
    export_df.to_excel(output_file, index=False)

    print(f"Total rows: {len(export_df)}")
    print(f"Unique patients: {export_df['patient_id'].nunique()}")
    print(f"Output file: {output_file}")


if __name__ == "__main__":
    main()

