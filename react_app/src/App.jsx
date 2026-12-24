import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { OverviewSection } from './sections/OverviewSection';
import { RiskSection } from './sections/RiskSection';
import { FlightExplorerSection } from './sections/FlightExplorerSection';
import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // Global Filters
  const [years, setYears] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedAirline, setSelectedAirline] = useState('');

  // Overview & Risk Data
  const [loading, setLoading] = useState(true);
  const [kpiData, setKpiData] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [topRoutes, setTopRoutes] = useState([]);
  const [timeblocks, setTimeblocks] = useState([]);
  const [codeshare, setCodeshare] = useState([]);

  // Flight Explorer Data
  const [flightsLoading, setFlightsLoading] = useState(true);
  const [flightsData, setFlightsData] = useState({ items: [], total_records: 0, total_pages: 1, page: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // 1. Initial Load: Filter Options
  useEffect(() => {
    async function loadFilters() {
      try {
        const data = await api.getFilters();
        setYears(data.years || []);
        setAirlines(data.airlines || []);
      } catch (err) {
        console.error('Failed to load filter choices:', err);
      }
    }
    loadFilters();
  }, []);

  // 2. Fetch Macro Telemetry (KPIs, Trends, Routes, Risk)
  const fetchMacroData = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (selectedYear) params.year = selectedYear;
    if (selectedAirline) params.airline = selectedAirline;

    try {
      const [kpi, trend, routes, times, code] = await Promise.all([
        api.getKpis(params),
        api.getMonthlyTrend(params),
        api.getTopRoutes(params),
        api.getTimeblocks(),
        api.getCodeshare(),
      ]);

      setKpiData(kpi);
      setTrendData(trend);
      setTopRoutes(routes);
      setTimeblocks(times);
      setCodeshare(code);
    } catch (err) {
      console.error('Error fetching analytics telemetry:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedYear, selectedAirline]);

  useEffect(() => {
    fetchMacroData();
  }, [fetchMacroData]);

  // 3. Fetch Flight Table Data
  const fetchFlights = useCallback(async () => {
    setFlightsLoading(true);
    const params = {
      page,
      limit: 15,
    };
    if (selectedYear) params.year = selectedYear;
    if (selectedAirline) params.airline = selectedAirline;
    if (statusFilter) params.status = statusFilter;
    if (searchTerm) params.search = searchTerm;

    try {
      const data = await api.getFlights(params);
      setFlightsData(data);
    } catch (err) {
      console.error('Error fetching flight manifest table:', err);
    } finally {
      setFlightsLoading(false);
    }
  }, [page, selectedYear, selectedAirline, statusFilter, searchTerm]);

  useEffect(() => {
    fetchFlights();
  }, [fetchFlights]);

  // Reset Filters
  const handleResetFilters = () => {
    setSelectedYear('');
    setSelectedAirline('');
    setStatusFilter('');
    setSearchTerm('');
    setPage(1);
  };

  // Export JSON
  const handleExportJson = async () => {
    try {
      const params = { limit: 1000 };
      if (selectedYear) params.year = selectedYear;
      if (selectedAirline) params.airline = selectedAirline;
      if (statusFilter) params.status = statusFilter;

      const data = await api.getFlights(params);
      const blob = new Blob([JSON.stringify(data.items, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AERO_ATC_FlightDW_Export_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export JSON:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex antialiased overflow-x-hidden">
      {/* Navigation Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Command Center */}
      <div className="pl-64 flex-1 flex flex-col min-h-screen">
        <Header activeTab={activeTab} onExportJson={handleExportJson} />

        <FilterBar
          years={years}
          airlines={airlines}
          selectedYear={selectedYear}
          selectedAirline={selectedAirline}
          onYearChange={(y) => {
            setSelectedYear(y);
            setPage(1);
          }}
          onAirlineChange={(a) => {
            setSelectedAirline(a);
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        <main className="p-8 flex-1 space-y-8">
          {activeTab === 'overview' && (
            <OverviewSection kpiData={kpiData} trendData={trendData} loading={loading} />
          )}

          {activeTab === 'risk' && (
            <RiskSection
              topRoutes={topRoutes}
              timeblocks={timeblocks}
              codeshare={codeshare}
              loading={loading}
            />
          )}

          {activeTab === 'explorer' && (
            <FlightExplorerSection
              flightsData={flightsData}
              loading={flightsLoading}
              statusFilter={statusFilter}
              searchTerm={searchTerm}
              page={page}
              onStatusChange={(st) => {
                setStatusFilter(st);
                setPage(1);
              }}
              onSearchChange={(sc) => {
                setSearchTerm(sc);
                setPage(1);
              }}
              onPageChange={setPage}
              onExportJson={handleExportJson}
            />
          )}
        </main>
      </div>
    </div>
  );
}
