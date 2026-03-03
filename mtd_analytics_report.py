r"""
MTD Analytics Report Generator
Generates a comprehensive Excel report with:
1. Daily Prescription Upload Trend (Chart)
2. Opportunities Captured (Table)
3. Patient Engagement Performance (Table)
"""

import os
import psycopg2
import pandas as pd
from datetime import datetime, timedelta
from dotenv import load_dotenv
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import BarChart, Reference
from openpyxl.utils import get_column_letter

# Load environment variables
load_dotenv()

# Color scheme
COLORS = {
    'dark_blue': '1F4E78',
    'light_blue': 'D6E4F5',
    'light_blue_2': 'B4C7E7',
    'light_green': 'C6E0B4',
    'green': '70AD47',
    'dark_green': '548235',
    'red': 'C00000',
    'orange': 'FFC000',
    'white': 'FFFFFF',
    'black': '000000',
    'gray': 'D9D9D9',
    'peach': 'FCE4D6'
}

def get_db_connection():
    """Create and return database connection"""
    try:
        conn = psycopg2.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            database=os.getenv('DB_NAME'),
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD'),
            port=os.getenv('DB_PORT', '5432')
        )
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        raise

def get_date_input():
    """Get date range input from user"""
    while True:
        try:
            start_str = input("Enter START date (DD-MM-YYYY): ")
            start_date = datetime.strptime(start_str, "%d-%m-%Y").date()
            
            end_str = input("Enter END date (DD-MM-YYYY): ")
            end_date = datetime.strptime(end_str, "%d-%m-%Y").date()
            
            if start_date > end_date:
                print("❌ Start date cannot be after end date. Try again.\n")
                continue
                
            print(f"\n✅ Fetching data from: {start_date.strftime('%d-%m-%Y')} to {end_date.strftime('%d-%m-%Y')}")
            return start_date, end_date
        except ValueError:
            print("❌ Invalid date format. Please use DD-MM-YYYY format.\n")

def apply_cell_style(cell, bg_color=None, font_color='000000', bold=False, align_h='left', align_v='center', border=True):
    """Apply styling to a cell"""
    if bg_color:
        cell.fill = PatternFill(start_color=bg_color, end_color=bg_color, fill_type='solid')
    cell.font = Font(name='Calibri', size=11, bold=bold, color=font_color)
    cell.alignment = Alignment(horizontal=align_h, vertical=align_v, wrap_text=True)
    if border:
        thin_border = Border(
            left=Side(style='thin'),
            right=Side(style='thin'),
            top=Side(style='thin'),
            bottom=Side(style='thin')
        )
        cell.border = thin_border

# ============================================================================
# DATA FETCHING FUNCTIONS
# ============================================================================

def fetch_daily_prescription_count(start_date, end_date):
    """Fetch daily prescription counts for the date range"""
    conn = None
    try:
        conn = get_db_connection()
        
        query = """
            SELECT 
                DATE(created_at) as prescription_date,
                COUNT(DISTINCT id) as unique_count
            FROM public.prescriptions
            WHERE 
                DATE(created_at) >= %s
                AND DATE(created_at) <= %s
            GROUP BY DATE(created_at)
            ORDER BY DATE(created_at) ASC;
        """
        
        df = pd.read_sql(query, conn, params=(start_date, end_date))
        return df
        
    except Exception as e:
        print(f"Error fetching prescription data: {e}")
        raise
    finally:
        if conn:
            conn.close()

def fetch_total_prescription_count(start_date, end_date):
    """Fetch total prescription count for the date range (Inclusive)"""
    conn = None
    try:
        conn = get_db_connection()
        query = """
            SELECT COUNT(id)
            FROM public.prescriptions
            WHERE 
                DATE(created_at) >= %s
                AND DATE(created_at) <= %s;
        """
        # Note: Using <= end_date to be inclusive, matching the opportunities logic
        cur = conn.cursor()
        cur.execute(query, (start_date, end_date))
        count = cur.fetchone()[0]
        return count
        
    except Exception as e:
        print(f"Error fetching total prescription count: {e}")
        return 0
    finally:
        if conn:
            conn.close()

def fetch_opportunities_count(start_date, end_date):
    """Fetch opportunities breakdown by action type"""
    conn = None
    try:
        conn = get_db_connection()
        
        # Convert dates to datetime strings for the query
        start_datetime = f"{start_date.strftime('%Y-%m-%d')} 00:00:00"
        end_datetime = f"{end_date.strftime('%Y-%m-%d')} 23:59:59"
        
        query = """
        WITH base AS (
            SELECT
                va.visit_id,
                va.patient_id,
                va.agent_id,
                va.action_type AS task_type,
                
                -- STATUS LOGIC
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
                         AND va.workflow_secondary_status = 'couldnt_reach'
                         THEN 'not_connected'
                    ELSE 'pending'
                END AS status,
                
                -- PRIORITY LOGIC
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
                         AND va.workflow_secondary_status = 'couldnt_reach'
                         THEN 11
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
            
            -- Filter using IST date range converted to UTC
            AND pv.visit_date >= (
                TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC'
            )
            AND pv.visit_date < (
                TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC'
            )
        ),
        
        -- Patient-level tasks (DISTINCT first)
        patient_level_tasks AS (
            SELECT DISTINCT ON (b.patient_id, b.task_type)
                b.visit_id,
                b.patient_id,
                b.task_type,
                b.agent_id,
                b.status,
                b.created_at
            FROM base b
            WHERE b.task_type IN ('ip_admission', 'obstetrics')
            ORDER BY
                b.patient_id,
                b.task_type,
                b.priority,
                b.created_at DESC
        ),
        
        -- Visit-level tasks (DISTINCT first)
        visit_level_tasks AS (
            SELECT DISTINCT ON (b.visit_id, b.task_type)
                b.visit_id,
                b.patient_id,
                b.task_type,
                b.agent_id,
                b.status,
                b.created_at
            FROM base b
            WHERE b.task_type IN (
                'radiology_test',
                'lab_test',
                'follow_up',
                'referral',
                'medication'
            )
            ORDER BY
                b.visit_id,
                b.task_type,
                b.priority,
                b.created_at DESC
        ),
        
        -- Combined tasks with is_active filter AFTER distinct
        all_tasks_with_patient AS (
            SELECT
                t.visit_id,
                t.patient_id,
                t.task_type,
                t.agent_id,
                t.status,
                t.created_at,
                p.is_active
            FROM (
                SELECT * FROM patient_level_tasks
                UNION ALL
                SELECT * FROM visit_level_tasks
            ) t
            LEFT JOIN public.patients p
                   ON t.patient_id = p.id
            WHERE p.is_active = true
        )
        
        -- Count distinct task_types
        SELECT
            task_type,
            COUNT(*) as count
        FROM all_tasks_with_patient
        GROUP BY task_type
        ORDER BY task_type;
        """
        
        df = pd.read_sql(query, conn, params=(start_datetime, end_datetime))
        return df
        
    except Exception as e:
        print(f"Error fetching opportunities data: {e}")
        raise
    finally:
        if conn:
            conn.close()

def fetch_patient_engagement_data(start_date, end_date):
    """Fetch patient engagement metrics"""
    conn = None
    try:
        conn = get_db_connection()
        
        # Fetch call history data
        query = """
        SELECT
            ch.id                AS call_history_id,
            ch.patient_id,
            ch.created_by_id,
            u.first_name         AS agent_first_name,
            ch.created_at::date  AS call_date,
            ch.call_status,
            ch.call_reason,          
            ch.meta_data,
            sa.action_id         AS selected_action_id,
            va.action_type,
            va.status            AS visit_action_status,
            va.workflow_id,
            va.workflow_type,
            va.workflow_status,
            va.workflow_secondary_status,
            va.follow_up_date,
            va.created_at        AS action_created_at
            
        FROM public.call_history ch
        
        LEFT JOIN LATERAL (
            SELECT
                jsonb_array_elements_text(ch.meta_data->'selected_actions') AS action_id
        ) sa 
        ON ch.meta_data ? 'selected_actions'
        
        LEFT JOIN public.visits_actions va
            ON va.id::text = sa.action_id
        
        LEFT JOIN public.users u
            ON u.id = ch.created_by_id
        
        WHERE (ch.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
        
        ORDER BY
            ch.patient_id,
            ch.id,
            sa.action_id
        """
        
        df = pd.read_sql(query, conn, params=(start_date, end_date))
        
        # Fetch pending opportunities
        pending_query = """
        SELECT
            va.patient_id,
            va.action_type,
            va.workflow_status,
            va.workflow_secondary_status,
            va.follow_up_date,
            va.created_at
        FROM public.visits_actions va
        WHERE va.action_type IN ('ip_admission', 'radiology_test', 'follow_up')
        """
        
        pending_df = pd.read_sql(pending_query, conn)
        
        return df, pending_df
        
    except Exception as e:
        print(f"Error fetching patient engagement data: {e}")
        raise
    finally:
        if conn:
            conn.close()

def fetch_weekly_prescription_upload_data(start_date, end_date):
    """Fetch weekly prescription upload data using IST date boundaries."""
    conn = None
    try:
        conn = get_db_connection()

        query = """
            SELECT
                p.id AS prescription_id,
                pv.id AS visit_id,
                pv.patient_id AS visit_patient_id,
                p.center_id,
                c.name AS center_name,
                c.hospital_id,
                h.name AS hospital_name,
                p.uploaded_by,
                u.first_name AS uploader_name,
                p.status,
                p.form_data->>'workflow_code' AS workflow_code,
                CASE
                    WHEN p.form_data->>'workflow_code' = 'upload_prescription_workflow'
                        THEN 'Other OPD'
                    WHEN p.form_data->>'workflow_code' = 'upload_gynae_obs_workflow'
                        THEN 'Gynaecology OPD'
                    ELSE 'Unknown'
                END AS workflow_name,
                pv.department,
                (p.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') AS created_at_ist,
                p.created_at AS created_at_utc
            FROM public.prescriptions p
            LEFT JOIN public.patient_visits pv
                ON p.id = pv.prescription_id
            LEFT JOIN public.users u
                ON p.uploaded_by = u.id
            LEFT JOIN public.centers c
                ON p.center_id = c.id
            LEFT JOIN public.hospitals h
                ON c.hospital_id = h.id
            WHERE p.created_at >= (
                TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC'
            )
            AND p.created_at < (
                TIMESTAMP %s AT TIME ZONE 'Asia/Kolkata' AT TIME ZONE 'UTC'
            )
            ORDER BY p.created_at ASC;
        """

        start_datetime = f"{start_date.strftime('%Y-%m-%d')} 00:00:00"
        end_exclusive = end_date + timedelta(days=1)
        end_datetime = f"{end_exclusive.strftime('%Y-%m-%d')} 00:00:00"

        df = pd.read_sql(query, conn, params=(start_datetime, end_datetime))
        return df
    except Exception as e:
        print(f"Error fetching weekly prescription upload data: {e}")
        raise
    finally:
        if conn:
            conn.close()

def calculate_patient_engagement_metrics(df, pending_df, start_date, end_date):
    """Calculate patient engagement metrics"""
    
    # Action types to analyze
    action_types = {
        'ip_admission': 'Admission',
        'radiology_test': 'Radiology',
        'follow_up': 'Follow Up'
    }
    
    metrics = {}
    
    # 1. Total Opportunities
    metrics['Total Opportunities'] = len(df[df['action_type'].notna()])
    
    # 2. Unique Patient Outreach
    metrics['Unique Patient Outreach'] = df['patient_id'].nunique()
    
    # 3. Total Patient Educated (Connected)
    connected_df = df[df['call_status'] == 'connected']
    total_connected = connected_df['patient_id'].nunique()
    metrics['Total Patient Educated (Connected)'] = total_connected
    
    # 4. Not Connected
    total_outreach = metrics['Unique Patient Outreach']
    metrics['Not Connected'] = total_outreach - total_connected
    
    # Calculate percentage
    connected_pct = (total_connected / total_outreach * 100) if total_outreach > 0 else 0
    not_connected_pct = 100 - connected_pct
    
    # Action type wise metrics
    action_metrics = {}
    
    for action_key, action_name in action_types.items():
        action_df = df[df['action_type'] == action_key]
        
        # Unique patients outreached
        unique_outreach = action_df['patient_id'].nunique()
        
        # Connected patients
        action_connected_df = action_df[action_df['call_status'] == 'connected']
        unique_connected = action_connected_df['patient_id'].nunique()
        
        # Not connected
        unique_not_connected = unique_outreach - unique_connected
        
        # Connected opportunities breakdown
        completed = action_connected_df[action_connected_df['call_reason'] == 'visited']['patient_id'].nunique()
        bookings = action_connected_df[action_connected_df['call_reason'] == 'booking']['patient_id'].nunique()
        follow_up = action_connected_df[action_connected_df['call_reason'] == 'follow_up']['patient_id'].nunique()
        not_interested = action_connected_df[action_connected_df['call_reason'] == 'not_interested']['patient_id'].nunique()
        
        # Care Impact Rate
        care_impact_rate = ((completed + bookings) / unique_connected * 100) if unique_connected > 0 else 0
        
        # Calculate percentages
        connected_pct_action = (unique_connected / unique_outreach * 100) if unique_outreach > 0 else 0
        not_connected_pct_action = (unique_not_connected / unique_outreach * 100) if unique_outreach > 0 else 0
        
        # Calculate Pending Opportunities
        action_pending_df = pending_df[pending_df['action_type'] == action_key].copy()
        action_pending_df['created_at'] = pd.to_datetime(action_pending_df['created_at'], utc=True)
        action_pending_df['follow_up_date'] = pd.to_datetime(action_pending_df['follow_up_date'], errors='coerce')
        
        if action_key == 'ip_admission':
            cutoff_date_new_new = pd.Timestamp(start_date) - pd.Timedelta(days=7)
        else:
            cutoff_date_new_new = pd.Timestamp(start_date)
        
        cutoff_date_new_new = cutoff_date_new_new.tz_localize('UTC')
        
        pending_filtered = action_pending_df[
            (
                (action_pending_df['workflow_status'] == 'new') &
                (action_pending_df['workflow_secondary_status'] == 'new') &
                (action_pending_df['created_at'].notna()) &
                (action_pending_df['created_at'] < cutoff_date_new_new)
            ) |
            (
                (action_pending_df['workflow_status'].isin([
                    'follow_up', 'booking', 'insurance_loan_pending',
                    'waiting_for_doctor_reports', 'second_opinion', 'cost_help'
                ])) &
                (action_pending_df['follow_up_date'].notna()) &
                (action_pending_df['follow_up_date'].dt.date < start_date)
            ) |
            (
                (action_pending_df['workflow_status'] == 'new') &
                (action_pending_df['workflow_secondary_status'] == 'couldnt_reach_patient') &
                (action_pending_df['follow_up_date'].notna()) &
                (action_pending_df['follow_up_date'].dt.date < start_date)
            )
        ]
        
        pending_opportunities = pending_filtered['patient_id'].nunique()
        
        action_metrics[action_name] = {
            'Unique Patients Outreached': unique_outreach,
            'Unique Patients Educated (Connected)': unique_connected,
            'Connected %': int(connected_pct_action + 0.5),
            'Not Connected': unique_not_connected,
            'Not Connected %': int(not_connected_pct_action + 0.5),
            'Completed': completed,
            'Bookings': bookings,
            'Care Impact Rate': int(care_impact_rate + 0.5),
            'Follow Up': follow_up,
            'Not Interested': not_interested,
            'Pending Opportunities': pending_opportunities
        }
    
    return metrics, action_metrics, int(connected_pct + 0.5), int(not_connected_pct + 0.5)

# ============================================================================
# EXCEL SHEET CREATION FUNCTIONS
# ============================================================================

def create_prescription_trend_sheet(wb, df, start_date, end_date):
    """Create Sheet 1: Daily Prescription Upload Trend (Clean Bar Chart with Trendline)"""
    
    ws = wb.create_sheet("Prescription Trend", 0)
    
    # Title - Bold and Larger Font
    ws.merge_cells('A1:B1')
    title_cell = ws['A1']
    title_cell.value = "Daily Prescription Upload Trend"
    title_cell.font = Font(name='Calibri', size=16, bold=True, color='000000')
    title_cell.alignment = Alignment(horizontal='center', vertical='center')
    ws.row_dimensions[1].height = 30
    
    # Add empty row for spacing between title and chart
    ws.row_dimensions[2].height = 10
    
    # Headers
    ws['A3'] = 'Date'
    ws['B3'] = 'Prescriptions'
    
    for col in ['A3', 'B3']:
        apply_cell_style(ws[col], bg_color=COLORS['light_blue_2'], bold=True, align_h='center')
    
    # Data
    row = 4
    for _, data_row in df.iterrows():
        date_val = pd.to_datetime(data_row['prescription_date'])
        
        # Date
        ws[f'A{row}'] = date_val.strftime('%d %b')
        apply_cell_style(ws[f'A{row}'], align_h='center')
        
        # Count
        ws[f'B{row}'] = int(data_row['unique_count'])
        apply_cell_style(ws[f'B{row}'], align_h='center')
        
        row += 1
    
    # Column widths
    ws.column_dimensions['A'].width = 15
    ws.column_dimensions['B'].width = 20
    
    # ---------------------------------------------------------
    # Create Bar Chart with Trendline
    # ---------------------------------------------------------
    from openpyxl.chart import BarChart, Reference
    from openpyxl.chart.label import DataLabelList
    from openpyxl.chart.trendline import Trendline
    from openpyxl.chart.shapes import GraphicalProperties
    from openpyxl.drawing.line import LineProperties
    
    chart = BarChart()
    chart.type = "col"
    chart.style = 10
    chart.title = None  # Remove chart title since we have cell title
    chart.y_axis.title = 'Prescriptions'
    chart.x_axis.title = 'Date'
    chart.height = 10  # Reduced height for more compact chart
    chart.width = 25
    # Remove legend as it's just one series
    chart.legend = None 
    
    # Data
    data = Reference(ws, min_col=2, min_row=3, max_row=row-1, max_col=2)
    cats = Reference(ws, min_col=1, min_row=4, max_row=row-1)
    
    chart.add_data(data, titles_from_data=True)
    chart.set_categories(cats)
    
    # 1. Custom Bar Color (Dark Blue)
    if chart.series:
        s = chart.series[0]
        s.graphicalProperties.solidFill = COLORS['dark_blue'] # Solid Dark Blue
        
        # 2. Data Labels (Value Only - positioned above bars)
        from openpyxl.chart.label import DataLabelList
        s.dLbls = DataLabelList()
        s.dLbls.showVal = True          # Show value
        s.dLbls.showCatName = False     # Hide category name (date)
        s.dLbls.showSerName = False     # Hide series name
        s.dLbls.showPercent = False     # Hide percent
        s.dLbls.showLegendKey = False   # Hide legend key
        s.dLbls.position = 'outEnd'     # Position above bars
        
        # 3. Add Linear Trendline (Light Grey, No Equation)
        tline = Trendline(trendlineType='linear')
        tline.spPr = GraphicalProperties(ln=LineProperties(solidFill="D3D3D3", w=25400)) # Light grey line
        tline.dispRSqr = False  # Hide R² value
        tline.dispEq = False    # Hide equation
        s.trendline = tline
    
    ws.add_chart(chart, "D3")
    
    print("✅ Sheet 1: Prescription Trend created (Clean with Trendline)")

def create_opportunities_sheet(wb, df, end_date, total_prescriptions):
    """Create Sheet 2: Opportunities Captured (using total_prescriptions)"""
    
    ws = wb.create_sheet("Opportunities Captured")
    
    # Title with date
    ws.merge_cells('A1:C1')
    title_cell = ws['A1']
    title_cell.value = f"Opportunities Captured - {end_date.strftime('%dth %b')}"
    apply_cell_style(title_cell, bg_color=COLORS['dark_blue'], font_color=COLORS['white'], 
                    bold=True, align_h='center', align_v='center')
    ws.row_dimensions[1].height = 25
    
    # Headers
    ws['A2'] = 'Actionables'
    ws['B2'] = 'Count'
    ws['C2'] = 'Distribution'
    
    for col in ['A2', 'B2', 'C2']:
        apply_cell_style(ws[col], bg_color=COLORS['light_blue_2'], bold=True, align_h='center')
    
    # Task type mapping
    task_type_mapping = {
        'ip_admission': 'IP Admission',
        'obstetrics': 'Obstetrics',
        'radiology_test': 'Radiology',
        'lab_test': 'Lab tests',
        'follow_up': 'OPD Follow up',
        'referral': 'Referral',
        'medication': 'Medication'
    }
    
    # Data rows
    row = 3
    for _, data_row in df.iterrows():
        task_type = data_row['task_type']
        count = int(data_row['count'])
        
        # Calculate distribution based on Total Prescriptions
        distribution = (count / total_prescriptions * 100) if total_prescriptions > 0 else 0
        
        # Actionable name
        ws[f'A{row}'] = task_type_mapping.get(task_type, task_type)
        apply_cell_style(ws[f'A{row}'], align_h='left')
        
        # Count
        ws[f'B{row}'] = count
        apply_cell_style(ws[f'B{row}'], align_h='center')
        
        # Distribution
        ws[f'C{row}'] = f"{int(distribution + 0.5)}%"
        apply_cell_style(ws[f'C{row}'], align_h='center')
        
        row += 1
    
    # Total row - Show Total Prescriptions instead of sum
    ws[f'A{row}'] = 'Total Patients'
    ws[f'B{row}'] = int(total_prescriptions)
    ws[f'C{row}'] = '100%' 
    
    for col in ['A', 'B', 'C']:
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['light_blue_2'], bold=True, align_h='center')
    
    # Column widths
    ws.column_dimensions['A'].width = 25
    ws.column_dimensions['B'].width = 15
    ws.column_dimensions['C'].width = 15
    
    print("✅ Sheet 2: Opportunities Captured created")

def create_patient_engagement_sheet(wb, metrics, action_metrics, connected_pct, not_connected_pct, end_date):
    """Create Sheet 3: Patient Engagement Performance - EXACT REFERENCE MATCH (5 Columns)"""
    
    ws = wb.create_sheet("Patient Engagement")
    
    # Row 1: Title with date - spans all 5 columns (A-E)
    ws.merge_cells('A1:E1')
    ws['A1'] = f"Patient Engagement Performance ({end_date.strftime('%dth %b')})"
    apply_cell_style(ws['A1'], bg_color=COLORS['dark_blue'], font_color=COLORS['white'], 
                    bold=True, align_h='center', align_v='center')
    ws.row_dimensions[1].height = 25
    
    # Row 2: Empty
    row = 3
    
    # Rows 3-6: Overall Metrics 
    # Label spans A:B, Value spans C:E
    
    # Row 3: Total Opportunities
    ws.merge_cells(f'A{row}:B{row}')
    ws.merge_cells(f'C{row}:E{row}')
    ws[f'A{row}'] = 'Total Opportunities'
    ws[f'C{row}'] = metrics['Total Opportunities']
    apply_cell_style(ws[f'A{row}'], align_h='center', bold=True)
    apply_cell_style(ws[f'C{row}'], align_h='center', bold=True)
    
    apply_cell_style(ws[f'B{row}']) # Apply border to merged cells
    apply_cell_style(ws[f'D{row}'])
    apply_cell_style(ws[f'E{row}'])
    row += 1
    
    # Row 4: Unique Patient Outreach
    ws.merge_cells(f'A{row}:B{row}')
    ws.merge_cells(f'C{row}:E{row}')
    ws[f'A{row}'] = 'Unique Patient Outreach'
    ws[f'C{row}'] = metrics['Unique Patient Outreach']
    apply_cell_style(ws[f'A{row}'], align_h='center', bold=True)
    apply_cell_style(ws[f'C{row}'], align_h='center', bold=True)
    
    apply_cell_style(ws[f'B{row}'])
    apply_cell_style(ws[f'D{row}'])
    apply_cell_style(ws[f'E{row}'])
    row += 1
    
    # Row 5: Total Patient Educated (Connected) - Light Blue
    ws.merge_cells(f'A{row}:B{row}')
    ws.merge_cells(f'C{row}:E{row}')
    ws[f'A{row}'] = 'Total Patient Educated (Connected)'
    ws[f'C{row}'] = f"{metrics['Total Patient Educated (Connected)']} ({connected_pct}%)"
    
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['light_blue'], align_h='center', bold=True)
    apply_cell_style(ws[f'C{row}'], bg_color=COLORS['light_blue'], align_h='center', bold=True)
    
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['light_blue'])
    apply_cell_style(ws[f'D{row}'], bg_color=COLORS['light_blue'])
    apply_cell_style(ws[f'E{row}'], bg_color=COLORS['light_blue'])
    row += 1
    
    # Row 6: Not Connected - Peach
    ws.merge_cells(f'A{row}:B{row}')
    ws.merge_cells(f'C{row}:E{row}')
    ws[f'A{row}'] = 'Not Connected'
    ws[f'C{row}'] = f"{metrics['Not Connected']} ({not_connected_pct}%)"
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['peach'], align_h='center', bold=True)
    apply_cell_style(ws[f'C{row}'], bg_color=COLORS['peach'], align_h='center', bold=True)
    
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['peach'])
    apply_cell_style(ws[f'D{row}'], bg_color=COLORS['peach'])
    apply_cell_style(ws[f'E{row}'], bg_color=COLORS['peach'])
    row += 1
    
    # Row 7: Action Type Header (Dark Blue)
    # "Action Type" spans A:B
    ws.merge_cells(f'A{row}:B{row}')
    ws[f'A{row}'] = 'Action Type'
    ws[f'C{row}'] = 'Admission'
    ws[f'D{row}'] = 'Radiology'
    ws[f'E{row}'] = 'Follow Up'
    
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['dark_blue'], font_color=COLORS['white'], bold=True, align_h='center')
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['dark_blue'])
    
    for col in ['C', 'D', 'E']:
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['dark_blue'], font_color=COLORS['white'], bold=True, align_h='center')
    row += 1
    
    # Row 8: Unique Patients Outreached
    ws.merge_cells(f'A{row}:B{row}')
    ws[f'A{row}'] = 'Unique Patients Outreached\nby Actionable'
    apply_cell_style(ws[f'A{row}'], align_h='center')
    apply_cell_style(ws[f'B{row}'], align_h='center')
    
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)  # C, D, E
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Unique Patients Outreached']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], align_h='center')
    row += 1
    
    # Row 9: Unique Patients Educated (Light Blue)
    ws.merge_cells(f'A{row}:B{row}')
    ws[f'A{row}'] = 'Unique Patients Educated (Connected)\nby Actionable'
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['light_blue'], align_h='center')
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['light_blue'])
    
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)  # C, D, E
        if action_name in action_metrics:
            val = action_metrics[action_name]['Unique Patients Educated (Connected)']
            pct = action_metrics[action_name]['Connected %']
            ws[f'{col}{row}'] = f"{val} ({pct}%)"
        else:
            ws[f'{col}{row}'] = "0 (0%)"
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['light_blue'], align_h='center')
    row += 1
    
    # Row 10: Not Connected (Peach)
    ws.merge_cells(f'A{row}:B{row}')
    ws[f'A{row}'] = 'Not Connected'
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['peach'], align_h='center')
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['peach'])
    
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)  # C, D, E
        if action_name in action_metrics:
            val = action_metrics[action_name]['Not Connected']
            pct = action_metrics[action_name]['Not Connected %']
            ws[f'{col}{row}'] = f"{val} ({pct}%)"
        else:
            ws[f'{col}{row}'] = "0 (0%)"
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['peach'], align_h='center')
    row += 1
    
    # CONNECTED OPPORTUNITIES SECTION (Rows 11-15)
    start_row = row
    
    # Row 11: Completed (Light Green)
    ws[f'B{row}'] = 'Completed'
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['light_green'], align_h='center', bold=True)
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx) # C, D, E
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Completed']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['light_green'], align_h='center')
    row += 1
    
    # Row 12: Bookings (Light Green)
    ws[f'B{row}'] = 'Bookings'
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['light_green'], align_h='center', bold=True)
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Bookings']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['light_green'], align_h='center')
    row += 1
    
    # Row 13: Care Impact Rate (Dark Green)
    ws[f'B{row}'] = 'Care Impact\nRate'
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['green'], font_color=COLORS['white'], bold=True, align_h='center')
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)
        if action_name in action_metrics:
            ws[f'{col}{row}'] = f"{action_metrics[action_name]['Care Impact Rate']}%"
        else:
            ws[f'{col}{row}'] = "0%"
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['green'], font_color=COLORS['white'], bold=True, align_h='center')
    row += 1
    
    # Row 14: Follow Up (Light Blue - per reference image)
    ws[f'B{row}'] = 'Follow Up'
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['light_blue'], align_h='center')
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Follow Up']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['light_blue'], align_h='center')
    row += 1
    
    # Row 15: Not Interested (Red)
    ws[f'B{row}'] = 'Not Interested'
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['red'], font_color=COLORS['white'], align_h='center', bold=True)
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx)
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Not Interested']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['red'], font_color=COLORS['white'], align_h='center')
    
    # Merge A column for "Connected Opportunities" now that we have the range
    ws.merge_cells(f'A{start_row}:A{row}')
    ws[f'A{start_row}'] = 'Connected\nOpportunities'
    apply_cell_style(ws[f'A{start_row}'], align_h='center', align_v='center', bold=True)
    
    row += 1
    
    # Row 16: Total Pending Opportunities (Orange)
    # Label spans A:B
    ws.merge_cells(f'A{row}:B{row}')
    ws[f'A{row}'] = 'Total Pending Opportunities'
    apply_cell_style(ws[f'A{row}'], bg_color=COLORS['orange'], align_h='center', bold=True)
    apply_cell_style(ws[f'B{row}'], bg_color=COLORS['orange'])
    
    for idx, action_name in enumerate(['Admission', 'Radiology', 'Follow Up']):
        col = chr(67 + idx) # C, D, E
        if action_name in action_metrics:
            ws[f'{col}{row}'] = action_metrics[action_name]['Pending Opportunities']
        else:
            ws[f'{col}{row}'] = 0
        apply_cell_style(ws[f'{col}{row}'], bg_color=COLORS['orange'], align_h='center')
        
    # Column widths
    ws.column_dimensions['A'].width = 20
    ws.column_dimensions['B'].width = 25
    ws.column_dimensions['C'].width = 15
    ws.column_dimensions['D'].width = 15
    ws.column_dimensions['E'].width = 15
    
    print("✅ Sheet 3: Patient Engagement created")

def create_weekly_prescription_upload_sheet(wb, df, start_date, end_date):
    """Create Sheet 4: Weekly prescription upload summary and raw records."""
    ws = wb.create_sheet("Weekly Rx Upload")

    ws.merge_cells('A1:D1')
    ws['A1'] = f"Weekly Prescription Upload Trend ({start_date.strftime('%d %b')} - {end_date.strftime('%d %b')})"
    apply_cell_style(
        ws['A1'],
        bg_color=COLORS['dark_blue'],
        font_color=COLORS['white'],
        bold=True,
        align_h='center'
    )
    ws.row_dimensions[1].height = 25

    ws['A3'] = 'Week Range'
    ws['B3'] = 'Total Uploads'
    ws['C3'] = 'Avg Upload/Day'
    ws['D3'] = 'Distinct Uploaders'
    for col in ['A3', 'B3', 'C3', 'D3']:
        apply_cell_style(ws[col], bg_color=COLORS['light_blue_2'], bold=True, align_h='center')

    if not df.empty:
        # Normalize to tz-naive before arithmetic to avoid tz-aware vs tz-naive errors.
        created_at_ist = pd.to_datetime(df['created_at_ist']).dt.tz_localize(None)
        start_ts = pd.Timestamp(start_date)
        week_index = ((created_at_ist.dt.floor('D') - start_ts).dt.days // 7).clip(lower=0)
        week_start = start_ts + pd.to_timedelta(week_index * 7, unit='D')
        week_end = week_start + pd.to_timedelta(6, unit='D')

        summary_df = pd.DataFrame({
            'week_start': week_start,
            'week_end': week_end,
            'uploader_name': df['uploader_name']
        })
        summary = summary_df.groupby(['week_start', 'week_end'], as_index=False).agg(
            total_uploads=('uploader_name', 'size'),
            distinct_uploaders=('uploader_name', pd.Series.nunique)
        )
        summary['avg_upload_per_day'] = (summary['total_uploads'] / 7).round(2)
        summary = summary.sort_values(['week_start', 'week_end']).reset_index(drop=True)
    else:
        summary = pd.DataFrame(columns=[
            'week_start', 'week_end', 'total_uploads', 'avg_upload_per_day', 'distinct_uploaders'
        ])

    row = 4
    for _, r in summary.iterrows():
        ws[f'A{row}'] = f"{r['week_start'].strftime('%d %b')} - {r['week_end'].strftime('%d %b')}"
        ws[f'B{row}'] = int(r['total_uploads'])
        ws[f'C{row}'] = float(r['avg_upload_per_day'])
        ws[f'D{row}'] = int(r['distinct_uploaders']) if pd.notna(r['distinct_uploaders']) else 0
        apply_cell_style(ws[f'A{row}'], align_h='center')
        apply_cell_style(ws[f'B{row}'], align_h='center')
        apply_cell_style(ws[f'C{row}'], align_h='center')
        apply_cell_style(ws[f'D{row}'], align_h='center')
        row += 1

    if not summary.empty:
        chart = BarChart()
        chart.type = "col"
        chart.style = 10
        chart.title = "Week on Week Avg Prescription Upload/Day"
        chart.y_axis.title = "Avg Upload/Day"
        chart.x_axis.title = "Week"
        chart.height = 8
        chart.width = 18
        data = Reference(ws, min_col=3, min_row=3, max_row=row - 1, max_col=3)
        cats = Reference(ws, min_col=1, min_row=4, max_row=row - 1)
        chart.add_data(data, titles_from_data=True)
        chart.set_categories(cats)
        ws.add_chart(chart, "F3")

    ws.column_dimensions['A'].width = 24
    ws.column_dimensions['B'].width = 14
    ws.column_dimensions['C'].width = 16
    ws.column_dimensions['D'].width = 18

    details_start_row = max(row + 2, 8)
    detail_headers = [
        'prescription_id', 'visit_id', 'visit_patient_id', 'center_id', 'center_name',
        'hospital_id', 'hospital_name', 'uploaded_by', 'uploader_name', 'status',
        'workflow_code', 'workflow_name', 'department', 'created_at_ist', 'created_at_utc'
    ]
    for idx, header in enumerate(detail_headers, start=1):
        cell = ws.cell(row=details_start_row, column=idx, value=header)
        apply_cell_style(cell, bg_color=COLORS['light_blue_2'], bold=True, align_h='center')
        ws.column_dimensions[get_column_letter(idx)].width = max(
            ws.column_dimensions[get_column_letter(idx)].width, 16
        )

    current_row = details_start_row + 1
    for _, r in df.iterrows():
        for idx, col_name in enumerate(detail_headers, start=1):
            val = r.get(col_name)
            if pd.isna(val):
                val = ""
            ws.cell(row=current_row, column=idx, value=val)
            apply_cell_style(ws.cell(row=current_row, column=idx), align_h='center')
        current_row += 1

    print("✅ Sheet 4: Weekly Prescription Upload created")

# ============================================================================
# MAIN FUNCTION
# ============================================================================

def main():
    """Main function to generate the MTD Analytics Report"""
    
    print("\n" + "="*80)
    print("MTD ANALYTICS REPORT GENERATOR")
    print("="*80 + "\n")
    
    # Get date range from user
    start_date, end_date = get_date_input()
    
    print("\n📊 Fetching data from database...\n")
    
    try:
        # 1. Fetch Daily Prescription Count (MTD: 1st of Month to End Date)
        print("1️⃣  Fetching prescription trend data (MTD)...")
        mtd_start_date = start_date.replace(day=1)
        prescription_df = fetch_daily_prescription_count(mtd_start_date, end_date)
        print(f"   ✅ Found {len(prescription_df)} days of prescription data (from {mtd_start_date.strftime('%d-%b')})")
        
        # 2. Fetch Opportunities Count
        print("\n2️⃣  Fetching opportunities data...")
        opportunities_df = fetch_opportunities_count(start_date, end_date)
        total_prescriptions = fetch_total_prescription_count(start_date, end_date)
        print(f"   ✅ Found {len(opportunities_df)} opportunity types")
        print(f"   ✅ Total Prescriptions for Period: {total_prescriptions}")
        
        # 3. Fetch Patient Engagement Data
        print("\n3️⃣  Fetching patient engagement data...")
        engagement_df, pending_df = fetch_patient_engagement_data(start_date, end_date)
        print(f"   ✅ Found {len(engagement_df)} engagement records")

        # 4. Fetch Weekly Prescription Upload Data
        print("\n4️⃣  Fetching weekly prescription upload data...")
        weekly_prescription_df = fetch_weekly_prescription_upload_data(start_date, end_date)
        print(f"   ✅ Found {len(weekly_prescription_df)} weekly prescription upload records")
        
        # Calculate patient engagement metrics
        print("\n🔄 Calculating patient engagement metrics...")
        metrics, action_metrics, connected_pct, not_connected_pct = calculate_patient_engagement_metrics(
            engagement_df, pending_df, start_date, end_date
        )
        print("   ✅ Metrics calculated")
        
        # Create Excel Workbook
        print("\n📝 Creating Excel report...\n")
        wb = Workbook()
        
        # Remove default sheet
        if 'Sheet' in wb.sheetnames:
            wb.remove(wb['Sheet'])
        
        # Create sheets
        create_prescription_trend_sheet(wb, prescription_df, mtd_start_date, end_date)
        create_opportunities_sheet(wb, opportunities_df, end_date, total_prescriptions)
        create_patient_engagement_sheet(wb, metrics, action_metrics, connected_pct, not_connected_pct, end_date)
        create_weekly_prescription_upload_sheet(wb, weekly_prescription_df, start_date, end_date)
        
        # Save workbook with retry logic
        filename = f"MTD_Analytics_Report_{start_date.strftime('%d-%m-%Y')}_to_{end_date.strftime('%d-%m-%Y')}.xlsx"
        filepath = os.path.join(os.getcwd(), filename)
        
        try:
            wb.save(filepath)
            print(f"\n{'='*80}")
            print(f"✅ REPORT GENERATED SUCCESSFULLY!")
            print(f"{'='*80}")
            print(f"\n📄 File saved: {filepath}")
        except PermissionError:
            # If file is open, try adding a timestamp
            print(f"\n⚠️  Warning: Could not save to {filename} because it is open.")
            print("   Trying to save with timestamp...")
            
            timestamp = datetime.now().strftime("%H%M%S")
            filename = f"MTD_Analytics_Report_{start_date.strftime('%d-%m-%Y')}_to_{end_date.strftime('%d-%m-%Y')}_{timestamp}.xlsx"
            filepath = os.path.join(os.getcwd(), filename)
            
            wb.save(filepath)
            print(f"\n{'='*80}")
            print(f"✅ REPORT GENERATED SUCCESSFULLY! (Saved as new copy)")
            print(f"{'='*80}")
            print(f"\n📄 File saved: {filepath}")
        
        print(f"📅 Date Range: {start_date.strftime('%d-%m-%Y')} to {end_date.strftime('%d-%m-%Y')}")
        print(f"\n{'='*80}\n")
        
    except Exception as e:
        print(f"\n❌ An error occurred: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    import warnings
    # Suppress pandas/SQLAlchemy warnings
    warnings.filterwarnings('ignore', category=UserWarning, module='pandas')
    main()
