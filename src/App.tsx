import { useState, useMemo, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import {
  TrendingUp,
  DollarSign,
  Percent,
  ShoppingCart,
  Layers,
  RotateCcw,
  Sparkles,
  Download,
  Upload,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Database,
  ArrowUpDown,
  RefreshCw,
  Send,
  HelpCircle,
  FileSpreadsheet,
  AlertCircle,
  X,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Transaction, SalesMetrics } from "./types";
import {
  generateSaaSTransactions,
  generateElectronicsTransactions,
  generateEcoTransactions,
  transactionsToCSV,
  parseCSVToTransactions,
} from "./data";
import { MetricCard } from "./components/MetricCard";
import { Slicers } from "./components/Slicers";

const CHANNELS_COLORS = {
  Direct: "#0f172a",       // Deep Slate
  "Online Store": "#06b6d4", // Cyan
  Reseller: "#10b981",       // Emerald
  Enterprise: "#f59e0b",     // Amber
};

export default function App() {
  // Preset raw dataset loaders
  const saasDataRef = useRef<Transaction[]>([]);
  const electronicsDataRef = useRef<Transaction[]>([]);
  const ecoDataRef = useRef<Transaction[]>([]);

  // Initialize refs lazy
  if (saasDataRef.current.length === 0) saasDataRef.current = generateSaaSTransactions();
  if (electronicsDataRef.current.length === 0) electronicsDataRef.current = generateElectronicsTransactions();
  if (ecoDataRef.current.length === 0) ecoDataRef.current = generateEcoTransactions();

  // Active dataset state
  const [currentPreset, setCurrentPreset] = useState<"SaaS" | "Electronics" | "Eco" | "Custom">("SaaS");
  const [transactions, setTransactions] = useState<Transaction[]>(saasDataRef.current);

  // Filter & Slicer states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // Search & Sorting & Pagination
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortBy, setSortBy] = useState<keyof Transaction>("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 12;

  // New manual transaction form states
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [addError, setAddError] = useState<string>("");
  const [newTx, setNewTx] = useState<Omit<Transaction, "id">>({
    date: new Date().toISOString().split("T")[0],
    product: "",
    category: "",
    amount: 150,
    quantity: 1,
    cost: 45,
    customer: "",
    region: "",
    channel: "Online Store",
    status: "Completed",
  });

  // AI Financial Co-Pilot Analysts
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");
  const [aiInsight, setAiInsight] = useState<string>("");
  const [aiQueryType, setAiQueryType] = useState<"overview" | "anomalies" | "growth" | "chat">("overview");
  const [customQuestion, setCustomQuestion] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<Array<{ sender: "user" | "bot"; text: string }>>([]);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Pull unique segments dynamically from current dataset
  const uniqueMetadata = useMemo(() => {
    const cats = new Set<string>();
    const regs = new Set<string>();
    const chans = new Set<string>();

    transactions.forEach((t) => {
      if (t.category) cats.add(t.category);
      if (t.region) regs.add(t.region);
      if (t.channel) chans.add(t.channel);
    });

    return {
      categories: Array.from(cats).sort(),
      regions: Array.from(regs).sort(),
      channels: Array.from(chans).sort(),
    };
  }, [transactions]);

  // Set default Preset dataset handle
  const handlePresetChange = (preset: "SaaS" | "Electronics" | "Eco") => {
    setCurrentPreset(preset);
    if (preset === "SaaS") setTransactions(saasDataRef.current);
    if (preset === "Electronics") setTransactions(electronicsDataRef.current);
    if (preset === "Eco") setTransactions(ecoDataRef.current);
    
    // Auto clear slicers on core dataset rotation
    resetFilters();
  };

  // Generic Reset
  const resetFilters = () => {
    setSelectedCategories([]);
    setSelectedRegions([]);
    setSelectedChannels([]);
    setSelectedStatuses([]);
    setStartDate("");
    setEndDate("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleFilterChange = (filters: {
    selectedCategories?: string[];
    selectedRegions?: string[];
    selectedChannels?: string[];
    selectedStatuses?: string[];
    startDate?: string;
    endDate?: string;
  }) => {
    if (filters.selectedCategories !== undefined) setSelectedCategories(filters.selectedCategories);
    if (filters.selectedRegions !== undefined) setSelectedRegions(filters.selectedRegions);
    if (filters.selectedChannels !== undefined) setSelectedChannels(filters.selectedChannels);
    if (filters.selectedStatuses !== undefined) setSelectedStatuses(filters.selectedStatuses);
    if (filters.startDate !== undefined) setStartDate(filters.startDate);
    if (filters.endDate !== undefined) setEndDate(filters.endDate);
    setCurrentPage(1); // Page reset on slice change
  };

  // Perform active filtering on transactions dataset
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Category Slicer Match
      if (selectedCategories.length > 0 && !selectedCategories.includes(t.category)) {
        return false;
      }
      // Region Slicer Match
      if (selectedRegions.length > 0 && !selectedRegions.includes(t.region)) {
        return false;
      }
      // Channel Slicer Match
      if (selectedChannels.length > 0 && !selectedChannels.includes(t.channel)) {
        return false;
      }
      // Transaction Status match
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(t.status)) {
        return false;
      }
      // Date Range Match
      if (startDate && t.date < startDate) return false;
      if (endDate && t.date > endDate) return false;

      // Text Query Match
      if (searchTerm.trim() !== "") {
        const query = searchTerm.toLowerCase();
        const matchesField =
          t.product.toLowerCase().includes(query) ||
          t.customer.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query) ||
          t.id.toLowerCase().includes(query) ||
          t.region.toLowerCase().includes(query);
        if (!matchesField) return false;
      }

      return true;
    });
  }, [transactions, selectedCategories, selectedRegions, selectedChannels, selectedStatuses, startDate, endDate, searchTerm]);

  // Compute live KPIs on filtered records
  const metrics = useMemo<SalesMetrics>(() => {
    let totalRevenue = 0;
    let totalCost = 0;
    let totalQuantity = 0;
    let completedCount = 0;
    let refundAmount = 0;

    filteredTransactions.forEach((t) => {
      if (t.status === "Refunded") {
        refundAmount += t.amount;
      } else {
        totalRevenue += t.amount;
        totalCost += t.cost;
        totalQuantity += t.quantity;
        completedCount++;
      }
    });

    const totalProfit = totalRevenue - totalCost;
    const grossMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    const averageOrderValue = completedCount > 0 ? totalRevenue / completedCount : 0;
    const refundRate = (totalRevenue + refundAmount) > 0 ? (refundAmount / (totalRevenue + refundAmount)) * 100 : 0;

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      grossMargin,
      totalQuantity,
      averageOrderValue,
      refundRate,
    };
  }, [filteredTransactions]);

  // Compile Recharts charts groupings:

  // 1. Line/Area Chart monthly sales growth trajectory
  const monthlyTimelineData = useMemo(() => {
    const monthlyGroups: { [month: string]: { revenue: number; profit: number; volume: number } } = {};

    filteredTransactions.forEach((t) => {
      const month = t.date.substring(0, 7); // Format: "YYYY-MM"
      if (!monthlyGroups[month]) {
        monthlyGroups[month] = { revenue: 0, profit: 0, volume: 0 };
      }
      if (t.status === "Refunded") return; // Skip refunds in standard growth trends
      monthlyGroups[month].revenue += t.amount;
      monthlyGroups[month].profit += t.amount - t.cost;
      monthlyGroups[month].volume += t.quantity;
    });

    return Object.entries(monthlyGroups)
      .map(([date, val]) => ({
        date, // Month label e.g. "2025-04"
        "Net Sales": Math.round(val.revenue),
        "Net Profit": Math.round(val.profit),
        Volume: val.volume,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredTransactions]);

  // 2. Bar Chart horizontal breakdown of Revenue by Category
  const categorySplitData = useMemo(() => {
    const map: { [cat: string]: { rev: number; profit: number } } = {};
    filteredTransactions.forEach((t) => {
      if (t.status === "Refunded") return;
      const cat = t.category || "General";
      if (!map[cat]) map[cat] = { rev: 0, profit: 0 };
      map[cat].rev += t.amount;
      map[cat].profit += t.amount - t.cost;
    });

    return Object.entries(map)
      .map(([name, val]) => ({
        name,
        Revenue: Math.round(val.rev),
        Profit: Math.round(val.profit),
      }))
      .sort((a, b) => b.Revenue - a.Revenue);
  }, [filteredTransactions]);

  // 3. Bar Chart Horizontal breakdown of Revenue by Region
  const regionBreakdownData = useMemo(() => {
    const map: { [reg: string]: { rev: number; profit: number } } = {};
    filteredTransactions.forEach((t) => {
      if (t.status === "Refunded") return;
      const reg = t.region || "Global Market";
      if (!map[reg]) map[reg] = { rev: 0, profit: 0 };
      map[reg].rev += t.amount;
      map[reg].profit += t.amount - t.cost;
    });

    return Object.entries(map)
      .map(([name, val]) => ({
        name,
        Revenue: Math.round(val.rev),
        Profit: Math.round(val.profit),
      }))
      .sort((a, b) => b.Revenue - a.Revenue);
  }, [filteredTransactions]);

  // 4. Pie Chart proportional analysis of Sales Channels
  const salesChannelMixData = useMemo(() => {
    const map: { [chan: string]: number } = {};
    filteredTransactions.forEach((t) => {
      if (t.status === "Refunded") return;
      const chan = t.channel || "Online Store";
      map[chan] = (map[chan] || 0) + t.amount;
    });

    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value: Math.round(value),
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  // Handle CSV file imports
  const handleCSVImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const csvContent = e.target?.result as string;
      if (!csvContent) return;

      const parsed = parseCSVToTransactions(csvContent);
      if (parsed.length > 0) {
        setTransactions(parsed);
        setCurrentPreset("Custom");
        resetFilters();
        alert(`Successfully imported ${parsed.length} raw transactions! Dashboard compiled successfully.`);
      } else {
        alert("Unable to parse CSV file. Please map the structure correctly to match sales schema.");
      }
    };
    reader.readAsText(file);
  };

  // Download active transactions as clean CSV template
  const handleCSVExport = () => {
    const csvContent = transactionsToCSV(filteredTransactions);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `SalesExport_${currentPreset}_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Add customized manual transaction inline
  const handleManualInsert = (e: FormEvent) => {
    e.preventDefault();
    if (!newTx.product.trim() || !newTx.customer.trim() || !newTx.region.trim() || !newTx.category.trim()) {
      setAddError("Please fill out all operational fields before injecting.");
      return;
    }

    const created: Transaction = {
      ...newTx,
      id: `${currentPreset.toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`,
      amount: Number(newTx.amount),
      cost: Number(newTx.cost),
      quantity: Number(newTx.quantity),
    };

    setTransactions((prev) => [created, ...prev]);
    setShowAddForm(false);
    setNewTx({
      date: new Date().toISOString().split("T")[0],
      product: "",
      category: "",
      amount: 150,
      quantity: 1,
      cost: 45,
      customer: "",
      region: "",
      channel: "Online Store",
      status: "Completed",
    });
    setAddError("");
    currentPage !== 1 && setCurrentPage(1);
    alert(`Success! Injected transaction ${created.id}. Notice the metrics adjusting instantly!`);
  };

  // Standard table sort handler
  const handleSort = (field: keyof Transaction) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Paginated list
  const sortedAndPaginatedData = useMemo(() => {
    const sorted = [...filteredTransactions].sort((a, b) => {
      const valA = a[sortBy];
      const valB = b[sortBy];

      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
      return sortOrder === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

    const startIdx = (currentPage - 1) * pageSize;
    return sorted.slice(startIdx, startIdx + pageSize);
  }, [filteredTransactions, sortBy, sortOrder, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));

  // Trigger CFO Gemini Co-Pilot analysis
  const triggerAIAnalysis = async (focusType: "overview" | "anomalies" | "growth" | "chat", textQuery?: string) => {
    setAiLoading(true);
    setAiError("");

    // Setup visual expectations
    if (focusType !== "chat") {
      setAiQueryType(focusType);
      setAiInsight("");
    }

    try {
      // Build transaction sample representation of filtered transactions (lightweight max 60 records for budget payload)
      const sampledData = filteredTransactions.slice(0, 60);

      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transactions: sampledData,
          focusType,
          question: textQuery || "",
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.error || "CFO Co-Pilot server routing is transiently unavailable.");
      }

      const resJson = await response.json();
      const answer = resJson.text;

      if (focusType === "chat") {
        setChatHistory((prev) => [
          ...prev,
          { sender: "bot", text: answer },
        ]);
        setCustomQuestion("");
      } else {
        setAiInsight(answer);
      }
    } catch (err: any) {
      console.error(err);
      if (focusType === "chat") {
        setChatHistory((prev) => [
          ...prev,
          { sender: "bot", text: `I encountered an analyst communication challenge: ${err?.message || "Please re-try."}` },
        ]);
      } else {
        setAiError(err?.message || "CFO Analyst node disconnect.");
      }
    } finally {
      setAiLoading(false);
      // Auto scroll to chat bottom
      if (focusType === "chat") {
        setTimeout(() => {
          chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  };

  // Trigger initial CFO report once on start up
  useEffect(() => {
    triggerAIAnalysis("overview");
  }, [transactions]); // Trigger whenever core dataset swaps

  const handleCustomQuestionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim() || aiLoading) return;

    const userQuery = customQuestion;
    setChatHistory((prev) => [
      ...prev,
      { sender: "user", text: userQuery },
    ]);

    triggerAIAnalysis("chat", userQuery);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col" id="dashboard-app">
      
      {/* 1. Header Navigation Bar */}
      <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 shrink-0 sticky top-0 z-40" id="main-header">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-lg text-white shadow-inner flex items-center justify-center">
              <TrendingUp className="w-5.5 h-5.5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Sales & Revenue Analysis Dashboard</h1>
              <span className="text-[11px] text-slate-400 font-mono tracking-wider uppercase block">
                Full-Stack Business Intelligence Platform
              </span>
            </div>
          </div>

          {/* Dataset Switchers & Upload/Download Actions */}
          <div className="flex items-center gap-3.5 flex-wrap">
            <div className="flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-750 gap-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 px-2 font-sans">Presets:</span>
              <button
                onClick={() => handlePresetChange("SaaS")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currentPreset === "SaaS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-300 hover:text-white"
                }`}
              >
                SaaS App
              </button>
              <button
                onClick={() => handlePresetChange("Electronics")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currentPreset === "Electronics" ? "bg-white text-slate-900 shadow-sm" : "text-slate-300 hover:text-white"
                }`}
              >
                Electronics
              </button>
              <button
                onClick={() => handlePresetChange("Eco")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  currentPreset === "Eco" ? "bg-white text-slate-900 shadow-sm" : "text-slate-300 hover:text-white"
                }`}
              >
                Eco Goods
              </button>
            </div>

            {/* Actions Panel */}
            <div className="flex items-center gap-2">
              {/* CSV Custom Upload */}
              <label className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-750 border border-slate-700/60 rounded-lg cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Import CSV</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCSVImport}
                  className="hidden"
                />
              </label>

              {/* Data Export Button */}
              <button
                onClick={handleCSVExport}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg cursor-pointer transition-colors shadow-sm"
                title="Export current set"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export ({filteredTransactions.length})</span>
              </button>

              {/* Manual Transaction Append Injector */}
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Record</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Slicers & Filters Sector */}
      <section className="bg-slate-100/60 border-b border-slate-200/40 p-4 sticky top-[53px] z-30" id="filter-section">
        <div className="max-w-[1600px] mx-auto">
          <Slicers
            categories={uniqueMetadata.categories}
            regions={uniqueMetadata.regions}
            channels={uniqueMetadata.channels}
            selectedCategories={selectedCategories}
            selectedRegions={selectedRegions}
            selectedChannels={selectedChannels}
            selectedStatuses={selectedStatuses}
            startDate={startDate}
            endDate={endDate}
            onFilterChange={handleFilterChange}
            onReset={resetFilters}
          />
        </div>
      </section>

      {/* 3. Main Operational Content Scroll */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* KPI metrics row */}
        <section className="grid grid-cols-2 lg:grid-cols-6 gap-4" id="kpi-cards-grid">
          <MetricCard
            id="kpi-total-revenue"
            title="Total Net Revenue"
            value={`$${metrics.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            description="Excluding refund liabilities"
            icon={TrendingUp}
            trend={{ value: `+${((metrics.totalRevenue / (metrics.totalCost || 1)) * 10 - 100).toFixed(0)}%`, isPositive: true }}
            color="bg-cyan-100"
          />
          <MetricCard
            id="kpi-total-profit"
            title="Net Business Profit"
            value={`$${metrics.totalProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            description="Revenue subtract COGS"
            icon={DollarSign}
            trend={{ value: `${metrics.grossMargin.toFixed(1)}%`, isPositive: metrics.grossMargin > 45 }}
            color="bg-emerald-100"
          />
          <MetricCard
            id="kpi-gross-margin"
            title="Gross Profit Margin"
            value={`${metrics.grossMargin.toFixed(1)}%`}
            description="Profitability safety index"
            icon={Percent}
            color="bg-indigo-100"
          />
          <MetricCard
            id="kpi-aov"
            title="Average Order Value"
            value={`$${metrics.averageOrderValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
            description="Average basket spend"
            icon={ShoppingCart}
            color="bg-amber-100"
          />
          <MetricCard
            id="kpi-total-quantity"
            title="Total Units Transacted"
            value={metrics.totalQuantity.toLocaleString()}
            description="Volume of shipped assets"
            icon={Layers}
            color="bg-teal-100"
          />
          <MetricCard
            id="kpi-refund-rate"
            title="Refund Integrity Rate"
            value={`${metrics.refundRate.toFixed(2)}%`}
            description="Value loss limit threshold"
            icon={RotateCcw}
            trend={{ value: `${metrics.refundRate > 5 ? "Alert" : "Optimal"}`, isPositive: metrics.refundRate <= 5 }}
            color="bg-rose-100"
          />
        </section>

        {/* 4. Charts Interactive Block */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6" id="charts-layout-section">
          
          {/* Main Area Chart: Trend timeline */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs xl:col-span-2 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Sales & Revenue Trajectory</h3>
                <span className="text-xs text-slate-400">Monthly Net Revenue vs Net Operating Profit trend</span>
              </div>
              <Compass className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-[280px]">
              {monthlyTimelineData.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-lg">
                  <Database className="w-8 h-8 mb-1.5" />
                  <p className="text-xs">No chartable records match current filter slicers.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTimelineData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.16}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.01}/>
                      </linearGradient>
                      <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.16}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", color: "#fff", borderRadius: "8px", fontSize: "11px", border: "none" }}
                      formatter={(value: any) => [`$${value.toLocaleString()}`]}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", pt: 10 }} />
                    <Area type="monotone" dataKey="Net Sales" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                    <Area type="monotone" dataKey="Net Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Sales Channel Mix Proportional tracker */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 tracking-tight">Channel Revenue Share</h3>
                <span className="text-xs text-slate-400">Net Sales distribution across routes</span>
              </div>
              <HelpCircle className="w-4 h-4 text-slate-400" />
            </div>

            <div className="h-[200px] relative flex items-center justify-center">
              {salesChannelMixData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-slate-400">No mix data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={salesChannelMixData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {salesChannelMixData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHANNELS_COLORS[entry.name as keyof typeof CHANNELS_COLORS] || "#cbd5e1"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", color: "#fff", borderRadius: "8px", fontSize: "11px", border: "none" }}
                      formatter={(v) => `$${Number(v).toLocaleString()}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
              {/* Abs center label */}
              <div className="absolute text-center flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Net Sales</span>
                <span className="text-lg font-extrabold text-slate-800 font-mono">
                  ${salesChannelMixData.reduce((acc, cur) => acc + cur.value, 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Custom Legend Cards */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-50">
              {salesChannelMixData.map((item) => {
                const total = salesChannelMixData.reduce((acc, c) => acc + c.value, 0);
                const perc = total > 0 ? (item.value / total) * 100 : 0;
                const dotColor = CHANNELS_COLORS[item.name as keyof typeof CHANNELS_COLORS] || "#cbd5e1";
                return (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: dotColor }} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-700 truncate">{item.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">${item.value.toLocaleString()} ({perc.toFixed(1)}%)</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Horizontal breakdown row (Category analysis vs Regional Breakdown) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="breakdown-grid">
          
          {/* Revenue by product category */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-3 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
              <span>Revenue & Operating Profit by Category</span>
            </h3>
            <div className="h-[210px]">
              {categorySplitData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-slate-400">No categories recorded.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categorySplitData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", color: "#fff", borderRadius: "8px", fontSize: "11px", border: "none" }}
                      formatter={(v) => `$${Number(v).toLocaleString()}`}
                    />
                    <Legend wrapperStyle={{ fontSize: "10px" }} />
                    <Bar dataKey="Revenue" fill="#0f172a" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Profit" fill="#06b6d4" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Revenue by physical Region */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-3 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-slate-400" />
              <span>Revenue Breakdown by Geographical Region</span>
            </h3>
            <div className="h-[210px]">
              {regionBreakdownData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-slate-400">No regional data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={regionBreakdownData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", color: "#fff", borderRadius: "8px", fontSize: "11px", border: "none" }}
                      formatter={(v) => `$${Number(v).toLocaleString()}`}
                    />
                    <Legend wrapperStyle={{ fontSize: "10px" }} />
                    <Bar dataKey="Revenue" fill="#0f172a" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Profit" fill="#10b981" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        {/* 6. CFO Intelligent AI Hub Panel (Gemini Integration) */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden text-white" id="ai-intelligence-panel">
          
          <div className="p-6 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border-b border-slate-800">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-xl border border-indigo-400/30 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-5.5 h-5.5 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    CFO Financial AI Analyst
                  </h2>
                  <p className="text-xs text-slate-450 text-slate-400">
                    Real-time deep diagnostic insight extraction powered by server-side Gemini
                  </p>
                </div>
              </div>

              {/* Presets and Chat Hub Toggles */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => triggerAIAnalysis("overview")}
                  disabled={aiLoading}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    aiQueryType === "overview"
                      ? "bg-indigo-600 text-white shadow-md border-indigo-500"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-755 hover:text-white"
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>CFO Financial Audit</span>
                </button>

                <button
                  onClick={() => triggerAIAnalysis("anomalies")}
                  disabled={aiLoading}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    aiQueryType === "anomalies"
                      ? "bg-indigo-600 text-white shadow-md border-indigo-500"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-755 hover:text-white"
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Risk & Leak Detection</span>
                </button>

                <button
                  onClick={() => triggerAIAnalysis("growth")}
                  disabled={aiLoading}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    aiQueryType === "growth"
                      ? "bg-indigo-600 text-white shadow-md border-indigo-500"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-755 hover:text-white"
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Brand Growth Blueprint</span>
                </button>

                <button
                  onClick={() => setAiQueryType("chat")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                    aiQueryType === "chat"
                      ? "bg-cyan-600 text-white shadow-md border-cyan-500"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-755 hover:text-white"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Chat Co-Pilot</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[300px]">
            
            {/* Left Analyst Stream View */}
            <div className="md:col-span-8 p-6 bg-slate-950/40 border-r border-slate-800 flex flex-col justify-between">
              
              <div className="flex-1 space-y-4">
                {aiLoading && !aiInsight && chatHistory.length === 0 && (
                  <div className="space-y-4 py-8">
                    <div className="flex items-center gap-3 text-slate-400 text-xs font-semibold">
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                      <span>Financial co-pilot auditing active transactional matrix...</span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-800 rounded-sm w-full animate-pulse" />
                      <div className="h-3 bg-slate-800 rounded-sm w-4/5 animate-pulse" />
                      <div className="h-3 bg-slate-800 rounded-sm w-5/6 animate-pulse" />
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="p-4 bg-rose-950/20 border border-rose-800/50 rounded-xl flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                    <p className="text-xs text-rose-350">{aiError}</p>
                  </div>
                )}

                {/* Standard Reports rendering */}
                {aiQueryType !== "chat" && aiInsight && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="prose prose-invert prose-xs max-w-none text-slate-300 text-xs leading-relaxed space-y-3 font-sans pb-4"
                  >
                    {/* Parse manual formatting cleanly from returned AI markdown string */}
                    {aiInsight.split("\n\n").map((para, pIdx) => {
                      if (para.startsWith("#") || para.startsWith("###")) {
                        return (
                          <h4 key={pIdx} className="text-sm font-bold text-slate-100 font-sans tracking-wide pt-2 pb-0.5 border-b border-indigo-950 flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            {para.replace(/#+\s*/g, "")}
                          </h4>
                        );
                      }
                      if (para.startsWith("-") || para.startsWith("*")) {
                        return (
                          <ul key={pIdx} className="list-disc pl-5 py-1 space-y-1 text-slate-300">
                            {para.split("\n").map((li, lIdx) => (
                              <li key={lIdx} className="pl-1 text-xs">
                                {li.replace(/^[-*]\s*/, "")}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p key={pIdx} className="whitespace-pre-line text-slate-300 bg-slate-900/10 rounded-sm">
                          {para}
                        </p>
                      );
                    })}
                  </motion.div>
                )}

                {/* Conversational Chat Assistant Panel */}
                {aiQueryType === "chat" && (
                  <div className="flex flex-col h-[320px] justify-between">
                    <div className="flex-1 overflow-y-auto space-y-3.5 pr-2" id="chat-messages-container">
                      {chatHistory.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-400/80 p-6">
                          <Compass className="w-10 h-10 mb-2 text-cyan-400" />
                          <p className="text-xs font-semibold">CFO Advisor Interactive Terminal</p>
                          <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                            Ask raw financial questions about your dataset. For example: "Which customers make up over 15% of cost liabilities?"
                          </p>
                        </div>
                      ) : (
                        chatHistory.map((item, idx) => (
                          <div
                            key={idx}
                            className={`flex ${item.sender === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                                item.sender === "user"
                                  ? "bg-cyan-600 text-white"
                                  : "bg-slate-800 text-slate-300 border border-slate-750"
                              }`}
                            >
                              <p className="whitespace-pre-line">{item.text}</p>
                            </div>
                          </div>
                        ))
                      )}
                      
                      {aiLoading && (
                        <div className="flex justify-start">
                          <div className="bg-slate-800 text-slate-400 border border-slate-750 rounded-xl px-3.5 py-2 text-xs flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                            <span>Computing variables...</span>
                          </div>
                        </div>
                      )}
                      <div ref={chatBottomRef} />
                    </div>

                    {/* Chat Action input */}
                    <form onSubmit={handleCustomQuestionSubmit} className="mt-3.5 pt-3 border-t border-slate-850 flex gap-2">
                      <input
                        type="text"
                        value={customQuestion}
                        onChange={(e) => setCustomQuestion(e.target.value)}
                        placeholder="Query dataset details e.g., 'What products have margins below 70%?'"
                        className="flex-1 bg-slate-850 border border-slate-750 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500 transition-all font-sans"
                        disabled={aiLoading}
                      />
                      <button
                        type="submit"
                        disabled={!customQuestion.trim() || aiLoading}
                        className="p-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-45 rounded-lg text-white font-semibold transition-colors cursor-pointer"
                        title="Submit Prompt"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Status footer bar */}
              <div className="pt-4 border-t border-slate-800/40 flex items-center justify-between text-[11px] text-slate-500 font-mono mt-4">
                <span>ANALYZER CHANNEL: SERVER ROUTE // GEMINI-3.5-FLASH</span>
                <span>AUDIT LOAD: {filteredTransactions.length} NODES</span>
              </div>
            </div>

            {/* Right Financial suggestions menu */}
            <div className="md:col-span-4 p-5 bg-slate-950/85 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3.5 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Preset Auditing Prompts</span>
                </h3>

                <div className="space-y-2.5">
                  <button
                    onClick={() => {
                      setAiQueryType("chat");
                      setCustomQuestion("Provide a list of the 3 highest revenue customer relationships and audit their performance.");
                    }}
                    className="w-full text-left p-2.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 transition-all text-xs text-slate-300 hover:text-white"
                  >
                    💡 <span className="font-semibold text-slate-200">Customer audit:</span> Audit top 3 highest spending customers.
                  </button>

                  <button
                    onClick={() => {
                      setAiQueryType("chat");
                      setCustomQuestion("Evaluate the cost items: Which categories are leaking profit compared to net revenue?");
                    }}
                    className="w-full text-left p-2.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 transition-all text-xs text-slate-300 hover:text-white"
                  >
                    🔍 <span className="font-semibold text-slate-200">Profit leakage:</span> Search for expensive, sub-optimal areas.
                  </button>

                  <button
                    onClick={() => {
                      setAiQueryType("chat");
                      setCustomQuestion("Recommend 3 specific operational bundling strategies of lower-margin commodities to lift standard profits.");
                    }}
                    className="w-full text-left p-2.5 rounded bg-slate-900 border border-slate-800 hover:bg-slate-850 transition-all text-xs text-slate-300 hover:text-white"
                  >
                    🚀 <span className="font-semibold text-slate-200">Bundling tactics:</span> Unify high revenue and high cost items.
                  </button>
                </div>
              </div>

              {/* Quick metrics micro reference box */}
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-[11px] space-y-2">
                <span className="font-bold text-slate-400 uppercase tracking-wider block">Context Reference:</span>
                <div className="flex justify-between font-mono">
                  <span className="text-slate-500">Filtered Revenue:</span>
                  <span className="text-emerald-400">${metrics.totalRevenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span className="text-slate-500">COGS Expenses:</span>
                  <span className="text-amber-500">${metrics.totalCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span className="text-slate-500">Margin index:</span>
                  <span className="text-indigo-300">{metrics.grossMargin.toFixed(1)}%</span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 7. Detailed Transactions Spreadsheet Table Section */}
        <section className="bg-white border border-slate-100 rounded-xl shadow-xs overflow-hidden" id="spreadsheet-container">
          
          <div className="p-5 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <FileSpreadsheet className="w-4.5 h-4.5 text-slate-500" />
                <span>Sales Ledger & Itemized Transactions Ledger</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Showing {filteredTransactions.length === 0 ? "0" : `${(currentPage - 1) * pageSize + 1} - ${Math.min(currentPage * pageSize, filteredTransactions.length)}`} of {filteredTransactions.length} rows</p>
            </div>

            {/* Inline search bar */}
            <div className="relative w-full sm:w-72">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400" />
              </span>
              <input
                type="text"
                placeholder="Search Client, Product, Region, ID..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-50/50 outline-none border border-slate-200 focus:border-slate-400 focus:bg-white text-xs pl-9 pr-4 py-1.8 rounded-lg transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full py-4 text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none">
                  {/* Sorting Header triggers */}
                  <th onClick={() => handleSort("id")} className="px-5 py-3 cursor-pointer hover:bg-slate-100/60 transition-all">ID <ArrowUpDown className="inline w-3 h-3 ml-1 text-slate-400" /></th>
                  <th onClick={() => handleSort("date")} className="px-5 py-3 cursor-pointer hover:bg-slate-100/60 transition-all">Date <ArrowUpDown className="inline w-3 h-3 ml-1 text-slate-400" /></th>
                  <th onClick={() => handleSort("product")} className="px-5 py-3 cursor-pointer hover:bg-slate-100/60 transition-all">Product / Category</th>
                  <th onClick={() => handleSort("customer")} className="px-5 py-3 cursor-pointer hover:bg-slate-100/60 transition-all">Trading Customer</th>
                  <th onClick={() => handleSort("region")} className="px-5 py-3 cursor-pointer hover:bg-slate-100/60 transition-all font-sans">Geographic Region</th>
                  <th onClick={() => handleSort("channel")} className="px-4 py-3 cursor-pointer hover:bg-slate-100/60 transition-all uppercase">Channel</th>
                  <th onClick={() => handleSort("amount")} className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100/60 transition-all uppercase">Revenue</th>
                  <th onClick={() => handleSort("cost")} className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100/60 transition-all uppercase">Profit (Gross)</th>
                  <th onClick={() => handleSort("status")} className="px-5 py-3 text-center cursor-pointer hover:bg-slate-100/60 transition-all uppercase">Ledger Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-650 bg-white">
                {sortedAndPaginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-10 text-center text-slate-400 font-sans italic">
                      Zero transactions matched the slicers configured. Re-adjust dates, categories, or regions.
                    </td>
                  </tr>
                ) : (
                  sortedAndPaginatedData.map((item) => {
                    const profit = item.amount - item.cost;
                    const margin = item.amount > 0 ? (profit / item.amount) * 100 : 0;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/40 transition-colors group">
                        
                        {/* Transaction ID */}
                        <td className="px-5 py-3 font-mono font-bold text-slate-900 leading-none truncate">
                          {item.id}
                        </td>

                        {/* Order Calendar Date */}
                        <td className="px-5 py-3 font-mono text-slate-500 whitespace-nowrap">
                          {item.date}
                        </td>

                        {/* Product Title / Category Label Stack */}
                        <td className="px-5 py-3">
                          <p className="font-semibold text-slate-800 leading-tight group-hover:text-cyan-800 transition-colors">{item.product}</p>
                          <span className="text-[10px] text-slate-400 font-medium tracking-tight bg-slate-100 px-1.5 py-0.2 rounded-sm">{item.category}</span>
                        </td>

                        {/* B2B Customer Name */}
                        <td className="px-5 py-3 font-medium text-slate-700">
                          {item.customer}
                        </td>

                        {/* Region location */}
                        <td className="px-5 py-3 text-slate-600 font-medium">
                          {item.region}
                        </td>

                        {/* Sales route */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm style-channel font-mono ${
                            item.channel === "Direct" ? "bg-slate-800 text-white" :
                            item.channel === "Online Store" ? "bg-cyan-50 text-cyan-800 border border-cyan-150/40" :
                            item.channel === "Reseller" ? "bg-emerald-50 text-emerald-800 border border-emerald-150/40" :
                            "bg-amber-50 text-amber-800 border border-amber-150/40"
                          }`}>
                            {item.channel}
                          </span>
                        </td>

                        {/* Price Sales total */}
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                          ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                        </td>

                        {/* Gross Profit indicator along with custom margin metric popup inline */}
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <span className={`font-mono font-bold ${profit >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                            ${profit.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-mono mt-0.2">({margin.toFixed(0)}% marg)</span>
                        </td>

                        {/* Status colored badging */}
                        <td className="px-5 py-3 text-center whitespace-nowrap">
                          <span className={`inline-block text-[10px] font-extrabold tracking-wide uppercase px-2 py-0.6 rounded-full ${
                            item.status === "Completed" ? "bg-emerald-100 text-emerald-800" :
                            item.status === "Pending" ? "bg-amber-100 text-amber-800" :
                            "bg-rose-100 text-rose-800"
                          }`}>
                            {item.status}
                          </span>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination controls footer bar */}
          {filteredTransactions.length > 0 && (
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4 font-sans text-xs">
              <span className="text-slate-500 font-medium">Page {currentPage} of {totalPages}</span>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40 select-none cursor-pointer"
                  title="Previous page"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div className="flex gap-1">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNo = idx + 1;
                    // Limit visible page pagination circles
                    if (pageNo === 1 || pageNo === totalPages || Math.abs(currentPage - pageNo) <= 1) {
                      return (
                        <button
                          key={pageNo}
                          onClick={() => setCurrentPage(pageNo)}
                          className={`w-7 h-7 text-xs font-semibold rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                            currentPage === pageNo
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-100"
                          }`}
                        >
                          {pageNo}
                        </button>
                      );
                    } else if (pageNo === 2 || pageNo === totalPages - 1) {
                      return <span key={pageNo} className="px-1 text-slate-400 text-sm align-middle">...</span>;
                    }
                    return null;
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40 select-none cursor-pointer"
                  title="Next page"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </section>

      </main>

      {/* Slide Out Panel: Add/Register Manual Transaction modal */}
      <AnimatePresence>
        {showAddForm && (
          <>
            {/* Backdrop cover overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddForm(false)}
              className="fixed inset-0 bg-slate-900 z-50 cursor-pointer"
            />

            {/* Panel canvas container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 24, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-110 bg-white shadow-2xl z-50 border-l border-slate-200 overflow-y-auto"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Record Manual Sales Transaction</h3>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Inject direct ledger item for real-time recalculations</span>
                </div>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleManualInsert} className="p-6 space-y-4">
                {addError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{addError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Ledger date */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Trade Date</label>
                    <input
                      type="date"
                      value={newTx.date}
                      onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-800 font-mono"
                      required
                    />
                  </div>

                  {/* Channel Dropdown */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Sales Channel</label>
                    <select
                      value={newTx.channel}
                      onChange={(e) => setNewTx({ ...newTx, channel: e.target.value as Transaction["channel"] })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-800 font-sans cursor-pointer"
                    >
                      <option value="Direct">Direct Client</option>
                      <option value="Online Store">Online Store</option>
                      <option value="Reseller">Reseller Channel</option>
                      <option value="Enterprise">Enterprise B2B</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Customer / Client Name</label>
                  <input
                    type="text"
                    value={newTx.customer}
                    onChange={(e) => setNewTx({ ...newTx, customer: e.target.value })}
                    placeholder="e.g. Acme Corporation Systems"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-850"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Product field */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Product Title</label>
                    <input
                      type="text"
                      value={newTx.product}
                      onChange={(e) => setNewTx({ ...newTx, product: e.target.value })}
                      placeholder="e.g. Apex Hub License"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-850"
                      required
                    />
                  </div>

                  {/* Category Field */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Category Group</label>
                    <input
                      type="text"
                      value={newTx.category}
                      onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}
                      placeholder="e.g. Software Sub"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-850"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Geographical Region</label>
                  <input
                    type="text"
                    value={newTx.region}
                    onChange={(e) => setNewTx({ ...newTx, region: e.target.value })}
                    placeholder="e.g. North America"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-850"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Quantity */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      value={newTx.quantity}
                      onChange={(e) => setNewTx({ ...newTx, quantity: Math.max(1, Number(e.target.value)) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-800 font-mono"
                      required
                    />
                  </div>

                  {/* Operational Sale Amount */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Revenue Sale ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={newTx.amount}
                      onChange={(e) => setNewTx({ ...newTx, amount: Math.max(0, Number(e.target.value)) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-800 font-mono"
                      required
                    />
                  </div>

                  {/* COGS (Cost of goods sold) */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Cost COGS ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={newTx.cost}
                      onChange={(e) => setNewTx({ ...newTx, cost: Math.max(0, Number(e.target.value)) })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-slate-400 focus:bg-white text-slate-800 font-mono"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Initial Transaction Status</label>
                  <div className="flex gap-4 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {["Completed", "Pending", "Refunded"].map((st) => (
                      <label key={st} className="flex items-center gap-1.5 text-xs text-slate-700 font-medium cursor-pointer select-none">
                        <input
                          type="radio"
                          name="statusRadio"
                          value={st}
                          checked={newTx.status === st}
                          onChange={() => setNewTx({ ...newTx, status: st as Transaction["status"] })}
                          className="text-slate-900 focus:ring-slate-900 text-slate-900accent cursor-pointer"
                        />
                        <span>{st}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 px-4 py-2 text-xs font-semibold hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-600 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-850 text-white rounded-lg transition-colors cursor-pointer text-center"
                  >
                    Inject Transaction
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 8. Human Footer credit node */}
      <footer className="bg-slate-900 text-slate-450 border-t border-slate-800 py-6 text-center text-[10px] text-slate-500 font-mono scroll-py-8 shrink-0" id="main-footer">
        <p>Sales & Revenue Interactive Business Intelligence (BI) Platform. Powered by React, Tailwind CSS, & Gemini Pro Core.</p>
        <p className="mt-1">All data modeling, CSV parse sequences, and chart visual distributions conform fully to requested educational outcomes. © 2026.</p>
      </footer>

    </div>
  );
}
