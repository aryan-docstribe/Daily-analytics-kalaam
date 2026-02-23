"""
Counsellor Attempts Analysis Script
- Daily counsellor-wise attempt count
- Week-on-week average attempts
"""

import os
import psycopg2
import pandas as pd
from datetime import datetime, timedelta
from dotenv import load_dotenv
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.chart import BarChart, Reference

load_dotenv()

# Color scheme
COLORS = {
    'header_blue': '1F4E78',
    'light_blue': 'D6E4F5',
    'light_orange': 'FFE4CC',
    'green': '70AD47',
    'light_green': 'C6E0B4',
    'teal': '4472C4',
    'white': 'FFFFFF',
    'black': '000000',
    'gray': 'D9D9D9'
}

def get_db_connection():
    return psycopg2.connect(
        host=os.getenv('DB_HOST'),
        database=os.getenv('DB_NAME'),
        user=os.getenv('DB_USER'),
        password=os.getenv('DB_PASSWORD'),
        port=os.getenv('DB_PORT', 5432)
    )

def validate_date(date_str):
    try:
        return datetime.strptime(date_str, '%d-%m-%Y')
    except ValueError:
        return None

def apply_cell_style(cell, bg_color=None, font_color='000000', bold=False, align_h='left', align_v='center', border=True):
    if bg_color:
        cell.fill = PatternFill(start_color=bg_color, end_color=bg_color, fill_type='solid')
    cell.font = Font(name='Calibri', size=11, bold=bold, color=font_color)
    cell.alignment = Alignment(horizontal=align_h, vertical=align_v, wrap_text=True)
    if border:
        cell.border = Border(
            left=Side(style='thin', color='000000'),
            right=Side(style='thin', color='000000'),
            top=Side(style='thin', color='000000'),
            bottom=Side(style='thin', color='000000')
        )

def set_column_width(ws, column, width):
    ws.column_dimensions[get_column_letter(column)].width = width

def fetch_counsellor_daily_attempts(start_date, end_date):
    """
    Fetch daily counsellor-wise attempt counts
    """
    query = """
    SELECT 
        (ch.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date as call_date,
        CONCAT(u.first_name, ' ', u.last_name) AS counsellor_name,
        u.first_name,
        u.last_name,
        COUNT(*) as attempt_count
    FROM public.call_history ch
    LEFT JOIN public.users u ON u.id = ch.created_by_id
    WHERE (ch.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')::date BETWEEN %s AND %s
    GROUP BY call_date, u.first_name, u.last_name
    ORDER BY call_date, u.first_name, u.last_name
    """
    conn = get_db_connection()
    df = pd.read_sql(query, conn, params=(start_date, end_date))
    conn.close()
    return df

def calculate_week_on_week_avg(df):
    """
    Calculate week-on-week average attempts per counsellor
    Starting from Dec 12, 2025 as anchor date
    """
    df['call_date'] = pd.to_datetime(df['call_date'])
    
    # Define the anchor date: Dec 12, 2025
    anchor_date = pd.Timestamp('2025-12-12')
    
    # Calculate days since anchor
    df['days_since_anchor'] = (df['call_date'] - anchor_date).dt.days
    
    # Calculate week number (0-indexed) - each week is 7 days starting from Dec 12
    df['week_num'] = (df['days_since_anchor'] // 7)
    
    # Calculate week start and end dates
    df['week_start'] = anchor_date + pd.to_timedelta(df['week_num'] * 7, unit='d')
    df['week_end'] = df['week_start'] + pd.Timedelta(days=6)
    
    # Format week label
    df['week_label'] = df['week_start'].dt.strftime('%b %d') + ' - ' + df['week_end'].dt.strftime('%b %d')
    
    # Calculate weekly totals per counsellor
    weekly_counsellor = df.groupby(['week_start', 'week_label', 'counsellor_name'])['attempt_count'].sum().reset_index()
    
    # Calculate average attempts per day per counsellor per week
    weekly_counsellor['avg_attempts_per_day'] = weekly_counsellor['attempt_count'] / 7
    
    # Calculate overall weekly average (all counsellors combined)
    weekly_total = df.groupby(['week_start', 'week_label'])['attempt_count'].sum().reset_index()
    
    # Count unique counsellors per week
    counsellors_per_week = df.groupby(['week_start', 'week_label'])['counsellor_name'].nunique().reset_index()
    counsellors_per_week.columns = ['week_start', 'week_label', 'counsellor_count']
    
    # Merge and calculate average
    weekly_total = weekly_total.merge(counsellors_per_week, on=['week_start', 'week_label'])
    weekly_total['avg_attempts_per_day'] = weekly_total['attempt_count'] / 7
    
    return weekly_counsellor, weekly_total

def create_daily_attempts_sheet(wb, df):
    """
    Sheet 1: Daily Counsellor-wise Attempts
    """
    ws = wb.create_sheet("Daily_Counsellor_Attempts")
    
    # Title
    ws.merge_cells('A1:C1')
    ws['A1'] = "Daily Counsellor-wise Attempt Count"
    apply_cell_style(ws['A1'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    ws.row_dimensions[1].height = 25
    
    # Headers
    ws['A2'] = 'Date'
    ws['B2'] = 'Counsellor Name'
    ws['C2'] = 'Attempt Count'
    for col in ['A', 'B', 'C']:
        apply_cell_style(ws[f'{col}2'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    
    # Data
    row = 3
    current_date = None
    for _, record in df.iterrows():
        date_val = record['call_date']
        counsellor = record['counsellor_name'] if record['counsellor_name'] else 'Unknown'
        count = int(record['attempt_count'])
        
        # Format date
        if isinstance(date_val, str):
            date_obj = pd.to_datetime(date_val)
        else:
            date_obj = date_val
        date_str = date_obj.strftime('%d %b %Y')
        
        # Add date in first column (merge cells for same date)
        if current_date != date_str:
            ws[f'A{row}'] = date_str
            apply_cell_style(ws[f'A{row}'], COLORS['light_blue'], align_h='center', bold=True)
            current_date = date_str
        else:
            ws[f'A{row}'] = ''
            apply_cell_style(ws[f'A{row}'], COLORS['light_blue'])
        
        ws[f'B{row}'] = counsellor
        ws[f'C{row}'] = count
        
        apply_cell_style(ws[f'B{row}'], align_h='left')
        apply_cell_style(ws[f'C{row}'], COLORS['teal'], COLORS['white'], bold=True, align_h='center')
        row += 1
    
    set_column_width(ws, 1, 18)
    set_column_width(ws, 2, 25)
    set_column_width(ws, 3, 18)

def create_weekly_avg_sheet(wb, weekly_counsellor_df, weekly_total_df):
    """
    Sheet 2: Week-on-Week Average Attempts - Counsellor-wise (Pivot Format)
    """
    ws = wb.create_sheet("Counsellor_Weekly_Breakdown")
    
    # Pivot the data: weeks as rows, counsellors as columns
    pivot_df = weekly_counsellor_df.pivot(
        index=['week_start', 'week_label'], 
        columns='counsellor_name', 
        values='avg_attempts_per_day'
    ).reset_index()
    
    # Sort by week_start
    pivot_df = pivot_df.sort_values('week_start')
    
    # Get counsellor names (columns)
    counsellor_columns = [col for col in pivot_df.columns if col not in ['week_start', 'week_label']]
    
    # Title
    num_cols = len(counsellor_columns) + 1
    ws.merge_cells(f'A1:{get_column_letter(num_cols)}1')
    ws['A1'] = "Counsellor-wise Weekly Average Attempts per Day"
    apply_cell_style(ws['A1'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    ws.row_dimensions[1].height = 25
    
    # Headers
    ws['A2'] = 'Week Period'
    for idx, counsellor in enumerate(counsellor_columns, start=2):
        col_letter = get_column_letter(idx)
        ws[f'{col_letter}2'] = counsellor if counsellor else 'Unknown'
        apply_cell_style(ws[f'{col_letter}2'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    apply_cell_style(ws['A2'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='left')
    
    # Data
    row = 3
    for _, record in pivot_df.iterrows():
        week_label = record['week_label']
        ws[f'A{row}'] = week_label
        apply_cell_style(ws[f'A{row}'], align_h='left', bold=True)
        
        for idx, counsellor in enumerate(counsellor_columns, start=2):
            col_letter = get_column_letter(idx)
            value = record[counsellor]
            if pd.notna(value):
                ws[f'{col_letter}{row}'] = int(round(value))
                apply_cell_style(ws[f'{col_letter}{row}'], COLORS['light_blue'], align_h='center')
            else:
                ws[f'{col_letter}{row}'] = '-'
                apply_cell_style(ws[f'{col_letter}{row}'], align_h='center')
        row += 1
    
    # Set column widths
    set_column_width(ws, 1, 25)
    for idx in range(2, num_cols + 1):
        set_column_width(ws, idx, 18)

def create_weekly_summary_sheet(wb, weekly_total_df):
    """
    Sheet 3: Weekly Summary (All Counsellors Combined) - Simplified Format
    """
    ws = wb.create_sheet("Weekly_Summary")
    
    # Title
    ws.merge_cells('A1:B1')
    overall_avg = weekly_total_df['avg_attempts_per_day'].mean()
    ws['A1'] = f"Week-on-week average attempts / day trend (avg {int(overall_avg)} attempts/day)"
    apply_cell_style(ws['A1'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    ws.row_dimensions[1].height = 25
    
    # Headers
    ws['A2'] = 'Row Labels'
    ws['B2'] = 'Attempts / Day'
    for col in ['A', 'B']:
        apply_cell_style(ws[f'{col}2'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='left')
    
    # Data
    row = 3
    for _, record in weekly_total_df.iterrows():
        week_label = record['week_label']
        avg_attempts = int(round(record['avg_attempts_per_day']))
        
        ws[f'A{row}'] = week_label
        ws[f'B{row}'] = avg_attempts
        
        apply_cell_style(ws[f'A{row}'], align_h='left')
        apply_cell_style(ws[f'B{row}'], COLORS['teal'], COLORS['white'], bold=True, align_h='center')
        row += 1
    
    set_column_width(ws, 1, 25)
    set_column_width(ws, 2, 18)

def create_counsellor_summary_sheet(wb, df):
    """
    Sheet 4: Counsellor Summary (Total attempts per counsellor)
    """
    ws = wb.create_sheet("Counsellor_Summary")
    
    # Calculate total attempts per counsellor
    counsellor_totals = df.groupby('counsellor_name')['attempt_count'].sum().reset_index()
    counsellor_totals = counsellor_totals.sort_values('attempt_count', ascending=False)
    
    # Title
    ws.merge_cells('A1:D1')
    total_attempts = counsellor_totals['attempt_count'].sum()
    ws['A1'] = f"Counsellor-wise Total Attempts (Total: {total_attempts})"
    apply_cell_style(ws['A1'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    ws.row_dimensions[1].height = 25
    
    # Headers
    ws['A2'] = 'Counsellor Name'
    ws['B2'] = 'Total Attempts'
    ws['C2'] = 'Distribution %'
    ws['D2'] = 'Visual'
    for col in ['A', 'B', 'C', 'D']:
        apply_cell_style(ws[f'{col}2'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center')
    
    # Data
    row = 3
    for _, record in counsellor_totals.iterrows():
        counsellor = record['counsellor_name'] if record['counsellor_name'] else 'Unknown'
        count = int(record['attempt_count'])
        distribution = (count / total_attempts * 100) if total_attempts > 0 else 0
        
        ws[f'A{row}'] = counsellor
        ws[f'B{row}'] = count
        ws[f'C{row}'] = f"{distribution:.1f}%"
        ws[f'D{row}'] = '█' * min(int(count / 10), 50)
        
        apply_cell_style(ws[f'A{row}'], align_h='left', bold=True)
        apply_cell_style(ws[f'B{row}'], COLORS['teal'], COLORS['white'], bold=True, align_h='center')
        apply_cell_style(ws[f'C{row}'], align_h='center')
        apply_cell_style(ws[f'D{row}'], COLORS['teal'], COLORS['white'], align_h='left')
        row += 1
    
    # Total row
    ws[f'A{row}'] = 'TOTAL'
    ws[f'B{row}'] = total_attempts
    ws[f'C{row}'] = '100.0%'
    ws[f'D{row}'] = ''
    for col in ['A', 'B', 'C', 'D']:
        apply_cell_style(ws[f'{col}{row}'], COLORS['header_blue'], COLORS['white'], bold=True, align_h='center' if col != 'A' else 'left')
    
    set_column_width(ws, 1, 25)
    set_column_width(ws, 2, 18)
    set_column_width(ws, 3, 18)
    set_column_width(ws, 4, 50)

def main():
    print("\n" + "=" * 100)
    print("COUNSELLOR ATTEMPTS ANALYSIS - DAILY & WEEK-ON-WEEK".center(100))
    print("=" * 100 + "\n")
    
    while True:
        start_date_str = input("Enter START date (DD-MM-YYYY): ").strip()
        start_date = validate_date(start_date_str)
        if start_date:
            break
        print("Invalid date format. Please use DD-MM-YYYY format.\n")
    
    while True:
        end_date_str = input("Enter END date (DD-MM-YYYY): ").strip()
        end_date = validate_date(end_date_str)
        if end_date:
            if end_date >= start_date:
                break
            print("End date must be after or equal to start date.\n")
        print("Invalid date format. Please use DD-MM-YYYY format.\n")
    
    print("\nGenerating counsellor attempts analysis...")
    print("Please wait...\n")
    
    try:
        print("[1/3] Fetching daily counsellor attempts data...")
        df = fetch_counsellor_daily_attempts(start_date.date(), end_date.date())
        print(f"      Fetched {len(df)} records")
        
        if df.empty:
            print("\nNo data found for the specified date range.")
            return
        
        print("[2/3] Calculating week-on-week averages...")
        weekly_counsellor_df, weekly_total_df = calculate_week_on_week_avg(df)
        print(f"      Calculated {len(weekly_total_df)} weeks of data")
        
        print("[3/3] Creating Excel workbook...")
        wb = Workbook()
        wb.remove(wb.active)
        
        print("  [1/4] Creating Daily Attempts sheet...")
        create_daily_attempts_sheet(wb, df)
        
        print("  [2/4] Creating Weekly Average sheet...")
        create_weekly_avg_sheet(wb, weekly_counsellor_df, weekly_total_df)
        
        print("  [3/4] Creating Weekly Summary sheet...")
        create_weekly_summary_sheet(wb, weekly_total_df)
        
        print("  [4/4] Creating Counsellor Summary sheet...")
        create_counsellor_summary_sheet(wb, df)
        
        # Display week-on-week summary in console BEFORE saving
        print("\n" + "=" * 100)
        print("WEEK-ON-WEEK AVERAGE ATTEMPTS / DAY TREND".center(100))
        print("=" * 100 + "\n")
        
        overall_weekly_avg = weekly_total_df['avg_attempts_per_day'].mean()
        print(f"Overall Average: {int(overall_weekly_avg)} attempts/day\n")
        
        # Print table header
        print(f"{'Row Labels':<20} {'Attempts / Day':>15}")
        print("-" * 40)
        
        # Print weekly data
        for _, record in weekly_total_df.iterrows():
            week_label = record['week_label']
            avg_attempts = int(round(record['avg_attempts_per_day']))
            print(f"{week_label:<20} {avg_attempts:>15}")
        
        print("\n" + "=" * 100 + "\n")
        
        # Save file
        reports_dir = 'reports'
        if not os.path.exists(reports_dir):
            os.makedirs(reports_dir)
        
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{reports_dir}/Counsellor_Attempts_Analysis_{start_date_str}_to_{end_date_str}_{timestamp}.xlsx"
        
        wb.save(filename)
        
        print("=" * 100)
        print("EXCEL REPORT GENERATED SUCCESSFULLY!".center(100))
        print("=" * 100)
        print(f"\nFile saved: {filename}")
        print(f"\nReport contains {len(wb.sheetnames)} sheets:")
        for i, sheet_name in enumerate(wb.sheetnames, 1):
            print(f"  {i}. {sheet_name}")
        
        # Display summary stats
        print("\n" + "-" * 100)
        print("SUMMARY STATISTICS".center(100))
        print("-" * 100)
        total_attempts = df['attempt_count'].sum()
        total_counsellors = df['counsellor_name'].nunique()
        avg_daily_attempts = df.groupby('call_date')['attempt_count'].sum().mean()
        
        print(f"\nTotal Attempts: {total_attempts}")
        print(f"Total Counsellors: {total_counsellors}")
        print(f"Average Daily Attempts: {avg_daily_attempts:.1f}")
        print(f"Average Weekly Attempts/Day: {int(overall_weekly_avg)}")
        print("\n" + "=" * 100 + "\n")
        
    except Exception as e:
        print(f"\nError: {str(e)}\n")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
