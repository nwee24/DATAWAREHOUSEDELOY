import os
import sqlite3
from typing import Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

app = FastAPI(title="FlightDW ATC Analytics API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "flight_dw.db")
STATIC_DIR = os.path.join(BASE_DIR, "static")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@app.get("/api/filters")
def get_filters():
    conn = get_db()
    cur = conn.cursor()
    
    cur.execute("SELECT DISTINCT Year FROM Dim_Month ORDER BY Year;")
    years = [r["Year"] for r in cur.fetchall()]
    
    cur.execute("SELECT AirlineKey, IATA_Code FROM Dim_Airline ORDER BY IATA_Code;")
    airlines = [{"key": r["AirlineKey"], "code": r["IATA_Code"]} for r in cur.fetchall()]
    
    conn.close()
    return {"years": years, "airlines": airlines}

@app.get("/api/kpis")
def get_kpis(
    year: Optional[int] = None, 
    airline: Optional[str] = None,
    airline_key: Optional[int] = None
):
    conn = get_db()
    cur = conn.cursor()
    
    where_clauses = []
    params = []
    
    if year:
        where_clauses.append("CAST(DateKey / 10000 AS INT) = ?")
        params.append(year)
    if airline_key:
        where_clauses.append("f.OperatingAirlineKey = ?")
        params.append(airline_key)
    elif airline:
        where_clauses.append("(mk.IATA_Code = ? OR op.IATA_Code = ?)")
        params.extend([airline.upper(), airline.upper()])
        
    where_str = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""
    
    query = f"""
        SELECT 
            COUNT(*) AS total_flights,
            SUM(f.Cancelled) AS cancelled_flights,
            SUM(f.Diverted) AS diverted_flights,
            COUNT(DISTINCT f.OriginAirportKey || '-' || f.DestAirportKey) AS total_routes,
            COUNT(DISTINCT f.OperatingAirlineKey) AS active_airlines
        FROM Fact_Flight f
        JOIN Dim_Airline mk ON mk.AirlineKey = f.MarketingAirlineKey
        JOIN Dim_Airline op ON op.AirlineKey = f.OperatingAirlineKey
        {where_str};
    """
    cur.execute(query, params)
    row = cur.fetchone()
    
    total = row["total_flights"] or 0
    cancelled = row["cancelled_flights"] or 0
    diverted = row["diverted_flights"] or 0
    cancel_rate = round((cancelled * 100.0 / total), 2) if total > 0 else 0.0
    divert_rate = round((diverted * 100.0 / total), 2) if total > 0 else 0.0
    
    conn.close()
    return {
        "total_flights": total,
        "cancelled": cancelled,
        "cancelled_flights": cancelled,
        "diverted": diverted,
        "diverted_flights": diverted,
        "cancel_rate": cancel_rate,
        "divert_rate": divert_rate,
        "total_routes": row["total_routes"] or 0,
        "active_airlines": row["active_airlines"] or 0
    }

@app.get("/api/monthly-trend")
def get_monthly_trend(year: Optional[int] = None, airline: Optional[str] = None):
    conn = get_db()
    cur = conn.cursor()
    
    where_clauses = []
    params = []
    if year:
        where_clauses.append("m.Year = ?")
        params.append(year)
    if airline:
        where_clauses.append("mk.IATA_Code = ?")
        params.append(airline.upper())
        
    where_str = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""
    
    query = f"""
        SELECT 
            m.Year,
            m.Month,
            m.MonthKey,
            SUM(c.TotalFlights) AS total,
            SUM(c.CancelledFlights) AS cancelled,
            ROUND(100.0 * SUM(c.CancelledFlights) / SUM(c.TotalFlights), 2) AS cancel_rate
        FROM Fact_CodeShareMonthly c
        JOIN Dim_Month m ON m.MonthKey = c.MonthKey
        JOIN Dim_Airline mk ON mk.AirlineKey = c.MarketingAirlineKey
        {where_str}
        GROUP BY m.MonthKey, m.Year, m.Month
        ORDER BY m.MonthKey;
    """
    cur.execute(query, params)
    rows = cur.fetchall()
    
    data = []
    for r in rows:
        month_label = f"{r['Year']}-{str(r['Month']).zfill(2)}"
        data.append({
            "month": month_label,
            "month_label": month_label,
            "year": r["Year"],
            "total": r["total"],
            "total_flights": r["total"],
            "cancelled": r["cancelled"],
            "cancel_rate": r["cancel_rate"]
        })
        
    conn.close()
    return data

@app.get("/api/top-routes")
def get_top_routes(year: Optional[int] = None, limit: int = 10):
    conn = get_db()
    cur = conn.cursor()
    
    where_sql = "WHERE m.Year = ?" if year else ""
    params = [year] if year else []
    
    query = f"""
        SELECT 
            o.Code || ' → ' || d.Code AS route,
            o.CityName AS origin_city,
            d.CityName AS dest_city,
            SUM(r.TotalFlights) AS total,
            SUM(r.CancelledFlights) AS cancelled,
            ROUND(100.0 * SUM(r.CancelledFlights) / SUM(r.TotalFlights), 2) AS cancel_rate
        FROM Fact_RouteMonthly r
        JOIN Dim_Airport o ON o.AirportKey = r.OriginAirportKey
        JOIN Dim_Airport d ON d.AirportKey = r.DestAirportKey
        JOIN Dim_Month m ON m.MonthKey = r.MonthKey
        {where_sql}
        GROUP BY o.Code, d.Code, o.CityName, d.CityName
        HAVING SUM(r.TotalFlights) >= 150
        ORDER BY cancel_rate DESC, total DESC
        LIMIT {limit};
    """
    cur.execute(query, params)
    rows = cur.fetchall()
    
    res = []
    for r in rows:
        res.append({
            "route": r["route"],
            "origin_city": r["origin_city"],
            "dest_city": r["dest_city"],
            "total": r["total"],
            "total_flights": r["total"],
            "cancelled": r["cancelled"],
            "cancel_rate": r["cancel_rate"]
        })
    conn.close()
    return res

@app.get("/api/timeblocks")
def get_timeblocks():
    conn = get_db()
    cur = conn.cursor()
    
    query = """
        SELECT 
            tb.TimeBlockKey,
            tb.TimeBlock AS timeblock,
            tb.DayPart,
            COUNT(*) AS total,
            SUM(f.Cancelled) AS cancelled,
            ROUND(100.0 * SUM(f.Cancelled) / COUNT(*), 2) AS cancel_rate
        FROM Fact_Flight f
        JOIN Dim_TimeBlock tb ON tb.TimeBlockKey = f.DepTimeBlockKey
        GROUP BY tb.TimeBlockKey, tb.TimeBlock, tb.DayPart
        ORDER BY tb.TimeBlockKey;
    """
    cur.execute(query)
    rows = cur.fetchall()
    res = [dict(r) for r in rows]
    conn.close()
    return res

@app.get("/api/codeshare")
def get_codeshare():
    conn = get_db()
    cur = conn.cursor()
    
    query = """
        SELECT 
            mk.IATA_Code AS airline,
            mk.IATA_Code AS marketing_airline,
            SUM(CASE WHEN cs.IsCodeShare = 0 THEN c.TotalFlights ELSE 0 END) AS own_flights,
            SUM(CASE WHEN cs.IsCodeShare = 1 THEN c.TotalFlights ELSE 0 END) AS partner_flights,
            ROUND(100.0 * SUM(CASE WHEN cs.IsCodeShare = 0 THEN c.CancelledFlights ELSE 0 END) / 
                  NULLIF(SUM(CASE WHEN cs.IsCodeShare = 0 THEN c.TotalFlights ELSE 0 END), 0), 2) AS own_cancel_rate,
            ROUND(100.0 * SUM(CASE WHEN cs.IsCodeShare = 1 THEN c.CancelledFlights ELSE 0 END) / 
                  NULLIF(SUM(CASE WHEN cs.IsCodeShare = 1 THEN c.TotalFlights ELSE 0 END), 0), 2) AS partner_cancel_rate,
            SUM(c.TotalFlights) AS total_flights
        FROM Fact_CodeShareMonthly c
        JOIN Dim_Airline mk ON mk.AirlineKey = c.MarketingAirlineKey
        JOIN Dim_CodeShare cs ON cs.CodeShareKey = c.CodeShareKey
        GROUP BY mk.IATA_Code
        HAVING SUM(CASE WHEN cs.IsCodeShare = 1 THEN c.TotalFlights ELSE 0 END) > 500
        ORDER BY total_flights DESC;
    """
    cur.execute(query)
    rows = cur.fetchall()
    res = [dict(r) for r in rows]
    conn.close()
    return res

@app.get("/api/flights")
def get_flights(
    page: int = 1,
    limit: int = 15,
    airline: Optional[str] = None,
    airline_key: Optional[int] = None,
    year: Optional[int] = None,
    origin_code: Optional[str] = None,
    dest_code: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None
):
    conn = get_db()
    cur = conn.cursor()
    
    where_clauses = []
    params = []
    
    if year:
        where_clauses.append("CAST(f.DateKey / 10000 AS INT) = ?")
        params.append(year)
    if airline:
        where_clauses.append("(mk.IATA_Code = ? OR op.IATA_Code = ?)")
        params.extend([airline.upper(), airline.upper()])
    elif airline_key:
        where_clauses.append("f.OperatingAirlineKey = ?")
        params.append(airline_key)
        
    if origin_code:
        where_clauses.append("orig.Code = ?")
        params.append(origin_code.upper())
    if dest_code:
        where_clauses.append("dest.Code = ?")
        params.append(dest_code.upper())
    if status == "cancelled":
        where_clauses.append("f.Cancelled = 1")
    elif status == "diverted":
        where_clauses.append("f.Diverted = 1")
    elif status == "completed":
        where_clauses.append("f.Cancelled = 0 AND f.Diverted = 0")
        
    if search:
        where_clauses.append("(orig.Code LIKE ? OR dest.Code LIKE ? OR mk.IATA_Code LIKE ? OR CAST(f.FlightNumberMarketing AS TEXT) LIKE ?)")
        s = f"%{search}%"
        params.extend([s, s, s, s])
        
    where_str = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""
    
    count_query = f"""
        SELECT COUNT(*) 
        FROM Fact_Flight f
        JOIN Dim_Airline mk ON mk.AirlineKey = f.MarketingAirlineKey
        JOIN Dim_Airline op ON op.AirlineKey = f.OperatingAirlineKey
        JOIN Dim_Airport orig ON orig.AirportKey = f.OriginAirportKey
        JOIN Dim_Airport dest ON dest.AirportKey = f.DestAirportKey
        {where_str};
    """
    cur.execute(count_query, params)
    total_records = cur.fetchone()[0]
    
    offset = (page - 1) * limit
    data_query = f"""
        SELECT 
            f.FlightKey,
            d.FlightDate,
            mk.IATA_Code AS MarketingAirline,
            op.IATA_Code AS OperatingAirline,
            f.FlightNumberMarketing AS FlightNum,
            orig.Code AS OriginCode,
            orig.CityName AS OriginCity,
            dest.Code AS DestCode,
            dest.CityName AS DestCity,
            tb.TimeBlock AS DepTimeBlock,
            f.Distance,
            f.Cancelled,
            f.Diverted
        FROM Fact_Flight f
        JOIN Dim_Date d ON d.DateKey = f.DateKey
        JOIN Dim_Airline mk ON mk.AirlineKey = f.MarketingAirlineKey
        JOIN Dim_Airline op ON op.AirlineKey = f.OperatingAirlineKey
        JOIN Dim_Airport orig ON orig.AirportKey = f.OriginAirportKey
        JOIN Dim_Airport dest ON dest.AirportKey = f.DestAirportKey
        JOIN Dim_TimeBlock tb ON tb.TimeBlockKey = f.DepTimeBlockKey
        {where_str}
        ORDER BY f.DateKey DESC, f.FlightKey ASC
        LIMIT ? OFFSET ?;
    """
    cur.execute(data_query, params + [limit, offset])
    rows = cur.fetchall()
    
    items = []
    for r in rows:
        st = "Completed"
        if r["Cancelled"] == 1:
            st = "Cancelled"
        elif r["Diverted"] == 1:
            st = "Diverted"
            
        flight_no = f"{r['MarketingAirline']}{r['FlightNum']}"
        items.append({
            "flight_key": r["FlightKey"],
            "flight_no": flight_no,
            "flight_num": flight_no,
            "date": r["FlightDate"],
            "airline": f"{r['MarketingAirline']} / {r['OperatingAirline']}",
            "marketing_airline": r["MarketingAirline"],
            "operating_airline": r["OperatingAirline"],
            "origin": f"{r['OriginCode']} ({r['OriginCity']})",
            "origin_code": r["OriginCode"],
            "dest": f"{r['DestCode']} ({r['DestCity']})",
            "dest_code": r["DestCode"],
            "dep_time": r["DepTimeBlock"],
            "distance": f"{r['Distance']:,} mi",
            "status": st
        })
        
    conn.close()
    return {
        "page": page,
        "limit": limit,
        "total_records": total_records,
        "total_pages": (total_records + limit - 1) // limit,
        "items": items
    }

os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

@app.get("/")
def serve_index():
    return FileResponse(os.path.join(STATIC_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
