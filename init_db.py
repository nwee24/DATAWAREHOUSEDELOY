import os
import sqlite3
import time
import pandas as pd

def build_database():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    project_dir = os.path.abspath(os.path.join(base_dir, ".."))
    excercise_dir = os.path.join(project_dir, "excercise")
    db_path = os.path.join(base_dir, "flight_dw.db")
    
    print(f"Bắt đầu khởi tạo cơ sở dữ liệu SQLite tại: {db_path}")
    t0 = time.time()
    
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    
    # 1. Load Dimensions
    dims = [
        ('Dim_Airline', 'Dim_Airline.csv'),
        ('Dim_Airport', 'Dim_Airport.csv'),
        ('Dim_Date', 'Dim_Date.csv'),
        ('Dim_TimeBlock', 'Dim_TimeBlock.csv'),
        ('Dim_CodeShare', 'Dim_CodeShare.csv')
    ]
    
    for table_name, file_name in dims:
        csv_file = os.path.join(excercise_dir, file_name)
        if os.path.exists(csv_file):
            print(f"Loading {table_name}...")
            df = pd.read_csv(csv_file)
            df.to_sql(table_name, conn, if_exists='replace', index=False)
            
    # Add DayPart to Dim_TimeBlock if missing
    cur.execute("""
        CREATE TABLE IF NOT EXISTS Dim_TimeBlock_New AS
        SELECT TimeBlockKey, TimeBlock, StartHour,
            CASE 
                WHEN StartHour BETWEEN 5 AND 11 THEN 'Sáng (05h-11h)'
                WHEN StartHour BETWEEN 12 AND 16 THEN 'Chiều (12h-16h)'
                WHEN StartHour BETWEEN 17 AND 21 THEN 'Tối (17h-21h)'
                ELSE 'Đêm (22h-04h)'
            END AS DayPart
        FROM Dim_TimeBlock;
    """)
    cur.execute("DROP TABLE Dim_TimeBlock")
    cur.execute("ALTER TABLE Dim_TimeBlock_New RENAME TO Dim_TimeBlock")
    
    # Create Dim_Month
    cur.execute("""
        CREATE TABLE IF NOT EXISTS Dim_Month AS
        SELECT 
            (Year * 100 + Month) AS MonthKey,
            Year,
            Quarter,
            Month,
            COUNT(*) AS NumDays
        FROM Dim_Date
        GROUP BY Year, Quarter, Month;
    """)
    
    # 2. Load Fact_Flight
    fact_csv = os.path.join(excercise_dir, "Fact_Flight.csv")
    print("Loading Fact_Flight (460,000 dòng)...")
    df_fact = pd.read_csv(fact_csv)
    df_fact.to_sql("Fact_Flight", conn, if_exists='replace', index=False)
    
    print("Tạo chỉ mục (indexes)...")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_date ON Fact_Flight(DateKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_origin ON Fact_Flight(OriginAirportKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_dest ON Fact_Flight(DestAirportKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_mkt ON Fact_Flight(MarketingAirlineKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_opr ON Fact_Flight(OperatingAirlineKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_time ON Fact_Flight(DepTimeBlockKey);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ff_cancel ON Fact_Flight(Cancelled);")

    # 3. Tạo Fact_RouteMonthly
    print("Tạo Fact_RouteMonthly...")
    cur.execute("""
        CREATE TABLE IF NOT EXISTS Fact_RouteMonthly AS
        SELECT
            CAST(f.DateKey / 100 AS INT) AS MonthKey,
            f.OriginAirportKey,
            f.DestAirportKey,
            SUM(f.Flights) AS TotalFlights,
            SUM(f.Cancelled) AS CancelledFlights,
            SUM(f.Diverted) AS DivertedFlights,
            SUM(f.Flights) - SUM(f.Cancelled) - SUM(f.Diverted) AS CompletedFlights,
            ROUND(1.0 * SUM(f.Cancelled) / SUM(f.Flights), 4) AS CancelRate,
            COUNT(DISTINCT f.OperatingAirlineKey) AS NumOperatingAirlines,
            SUM(f.Distance) AS TotalDistance,
            ROUND(AVG(f.CRSElapsedTime), 1) AS AvgCRSElapsedTime
        FROM Fact_Flight f
        GROUP BY CAST(f.DateKey / 100 AS INT), f.OriginAirportKey, f.DestAirportKey;
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_rm_month ON Fact_RouteMonthly(MonthKey);")

    # 4. Tạo Fact_CodeShareMonthly
    print("Tạo Fact_CodeShareMonthly...")
    cur.execute("""
        CREATE TABLE IF NOT EXISTS Fact_CodeShareMonthly AS
        SELECT
            CAST(f.DateKey / 100 AS INT) AS MonthKey,
            f.MarketingAirlineKey,
            f.OperatingAirlineKey,
            f.CodeShareKey,
            SUM(f.Flights) AS TotalFlights,
            SUM(f.Cancelled) AS CancelledFlights,
            SUM(f.Diverted) AS DivertedFlights,
            SUM(f.Flights) - SUM(f.Cancelled) - SUM(f.Diverted) AS CompletedFlights,
            ROUND(1.0 * SUM(f.Cancelled) / SUM(f.Flights), 4) AS CancelRate,
            COUNT(DISTINCT (f.OriginAirportKey * 100000 + f.DestAirportKey)) AS NumRoutes
        FROM Fact_Flight f
        GROUP BY CAST(f.DateKey / 100 AS INT), f.MarketingAirlineKey, f.OperatingAirlineKey, f.CodeShareKey;
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_csm_month ON Fact_CodeShareMonthly(MonthKey);")

    conn.commit()
    conn.close()
    print(f"Khởi tạo xong CSDL SQLite trong {time.time()-t0:.2f} giây!")

if __name__ == "__main__":
    build_database()
