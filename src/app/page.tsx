"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  Search, 
  Plus, 
  Settings, 
  LayoutDashboard, 
  Home, 
  Shield, 
  Download,
  Moon,
  Sun,
  AlertCircle,
  CheckCircle2,
  ScanLine,
  X
} from "lucide-react";
import { cn, generateId, formatDate } from "@/lib/utils";
import { ScanCard } from "@/components/ScanCard";
import { FileUpload } from "@/components/FileUpload";
import { Toast } from "@/components/Toast";
import { askAI, generatePrivacyPolicyPrompt } from "@/lib/ai";

interface Scan {
  id: string;
  url: string;
  date: string;
  status: "completed" | "scanning" | "failed";
  trackers: string[];
  cookies: number;
  localStorageItems: number;
  thirdPartyScripts: number;
  riskScore: "low" | "medium" | "high";
  privacyPolicy?: string;
}

const initialScans: Scan[] = [
  {
    id: "1",
    url: "https://shopify-store-demo.com",
    date: "2024-03-15",
    status: "completed",
    trackers: ["Google Analytics", "Facebook Pixel", "Hotjar", "Klaviyo"],
    cookies: 24,
    localStorageItems: 8,
    thirdPartyScripts: 12,
    riskScore: "high",
  },
  {
    id: "2",
    url: "https://indie-hacker-saas.io",
    date: "2024-03-14",
    status: "completed",
    trackers: ["Plausible Analytics", "Stripe.js"],
    cookies: 3,
    localStorageItems: 2,
    thirdPartyScripts: 4,
    riskScore: "low",
  },
  {
    id: "3",
    url: "https://marketing-agency.net",
    date: "2024-03-13",
    status: "completed",
    trackers: ["Google Tag Manager", "HubSpot", "LinkedIn Insight", "Google Ads"],
    cookies: 18,
    localStorageItems: 5,
    thirdPartyScripts: 9,
    riskScore: "high",
  },
  {
    id: "4",
    url: "https://simple-blog.dev",
    date: "2024-03-12",
    status: "completed",
    trackers: ["Fathom Analytics"],
    cookies: 1,
    localStorageItems: 0,
    thirdPartyScripts: 2,
    riskScore: "low",
  },
  {
    id: "5",
    url: "https://ecommerce-fashion.store",
    date: "2024-03-11",
    status: "completed",
    trackers: ["Shopify Analytics", "TikTok Pixel", "Snapchat Pixel", "Pinterest Tag"],
    cookies: 32,
    localStorageItems: 12,
    thirdPartyScripts: 15,
    riskScore: "high",
  },
  {
    id: "6",
    url: "https://consulting-firm.com",
    date: "2024-03-10",
    status: "completed",
    trackers: ["Google Analytics", "Calendly", "Typeform"],
    cookies: 8,
    localStorageItems: 3,
    thirdPartyScripts: 6,
    riskScore: "medium",
  },
  {
    id: "7",
    url: "https://crypto-dashboard.app",
    date: "2024-03-09",
    status: "completed",
    trackers: ["Mixpanel", "Segment", "Intercom"],
    cookies: 6,
    localStorageItems: 4,
    thirdPartyScripts: 7,
    riskScore: "medium",
  },
  {
    id: "8",
    url: "https://portfolio-designer.me",
    date: "2024-03-08",
    status: "completed",
    trackers: ["Vercel Analytics"],
    cookies: 2,
    localStorageItems: 1,
    thirdPartyScripts: 3,
    riskScore: "low",
  },
  {
    id: "9",
    url: "https://newsletter-platform.com",
    date: "2024-03-07",
    status: "completed",
    trackers: ["ConvertKit", "Google Analytics", "Twitter Pixel"],
    cookies: 14,
    localStorageItems: 6,
    thirdPartyScripts: 8,
    riskScore: "medium",
  },
  {
    id: "10",
    url: "https://booking-platform.travel",
    date: "2024-03-06",
    status: "completed",
    trackers: ["Booking.com Affiliate", "Google Maps API", "Stripe.js", "Amplitude"],
    cookies: 21,
    localStorageItems: 9,
    thirdPartyScripts: 11,
    riskScore: "high",
  },
  {
    id: "11",
    url: "https://community-forum.org",
    date: "2024-03-05",
    status: "completed",
    trackers: ["Discourse Analytics", "Sentry"],
    cookies: 5,
    localStorageItems: 2,
    thirdPartyScripts: 4,
    riskScore: "low",
  },
  {
    id: "12",
    url: "https://real-estate-listings.com",
    date: "2024-03-04",
    status: "completed",
    trackers: ["Zillow API", "Google Analytics", "Facebook Pixel", "Drift Chat"],
    cookies: 16,
    localStorageItems: 7,
    thirdPartyScripts: 10,
    riskScore: "medium",
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "settings">("home");
  const [scans, setScans] = useState<Scan[]>(initialScans);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "risk" | "trackers">("date");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [userName, setUserName] = useState("Alex Developer");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showNewScanModal, setShowNewScanModal] = useState(false);
  const [newScanUrl, setNewScanUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [generatingPolicyId, setGeneratingPolicyId] = useState<string | null>(null);
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("privacyScans");
    const savedName = localStorage.getItem("privacyUserName");
    if (saved) {
      try {
        setScans(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved scans");
      }
    }
    if (savedName) setUserName(savedName);
    
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem("privacyScans", JSON.stringify(scans));
  }, [scans]);

  useEffect(() => {
    localStorage.setItem("privacyUserName", userName);
  }, [userName]);

  const filteredScans = useMemo(() => {
    let filtered = scans.filter((scan) =>
      scan.url.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return filtered.sort((a, b) => {
      if (sortBy === "date") return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "trackers") return b.trackers.length - a.trackers.length;
      const riskOrder = { high: 3, medium: 2, low: 1 };
      return riskOrder[b.riskScore] - riskOrder[a.riskScore];
    });
  }, [scans, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = scans.length;
    const highRisk = scans.filter((s) => s.riskScore === "high").length;
    const avgTrackers = total > 0 ? Math.round(scans.reduce((acc, s) => acc + s.trackers.length, 0) / total) : 0;
    const compliant = scans.filter((s) => s.privacyPolicy).length;
    return { total, highRisk, avgTrackers, compliant, complianceRate: total > 0 ? Math.round((compliant / total) * 100) : 0 };
  }, [scans]);

  const handleDeleteScan = (id: string) => {
    setScans((prev) => prev.filter((s) => s.id !== id));
    setToast({ message: "Scan deleted successfully", type: "success" });
  };

  const handleNewScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError("");
    
    if (!newScanUrl.trim()) {
      setUrlError("URL is required");
      return;
    }
    
    if (!newScanUrl.match(/^https?:\/\/.+/)) {
      setUrlError("Please enter a valid URL starting with http:// or https://");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const newScan: Scan = {
        id: generateId(),
        url: newScanUrl,
        date: new Date().toISOString().split("T")[0],
        status: "completed",
        trackers: ["Google Analytics", "Unknown Script"],
        cookies: Math.floor(Math.random() * 20) + 2,
        localStorageItems: Math.floor(Math.random() * 8),
        thirdPartyScripts: Math.floor(Math.random() * 10) + 2,
        riskScore: Math.random() > 0.5 ? "medium" : "low",
      };
      setScans((prev) => [newScan, ...prev]);
      setNewScanUrl("");
      setShowNewScanModal(false);
      setLoading(false);
      setToast({ message: "Website scanned successfully", type: "success" });
    }, 1500);
  };

  const handleFileUpload = (content: string, filename: string) => {
    try {
      let trackers: string[] = [];
      let cookies = 0;
      
      if (filename.endsWith(".json")) {
        const data = JSON.parse(content);
        trackers = data.trackers || [];
        cookies = data.cookies || 0;
      } else if (filename.endsWith(".csv")) {
        const lines = content.split("\n");
        trackers = lines.slice(1).filter(Boolean).map((line) => line.split(",")[0]).filter(Boolean);
        cookies = lines.length - 1;
      } else {
        trackers = content.split("\n").filter((line) => line.trim() && !line.startsWith("#"));
        cookies = trackers.length;
      }

      const newScan: Scan = {
        id: generateId(),
        url: `file://${filename}`,
        date: new Date().toISOString().split("T")[0],
        status: "completed",
        trackers: trackers.length > 0 ? trackers : ["Imported Data"],
        cookies: cookies || Math.floor(Math.random() * 15) + 1,
        localStorageItems: Math.floor(Math.random() * 5),
        thirdPartyScripts: trackers.length,
        riskScore: trackers.length > 5 ? "high" : trackers.length > 2 ? "medium" : "low",
      };
      
      setScans((prev) => [newScan, ...prev]);
      setToast({ message: `Imported ${filename} successfully`, type: "success" });
    } catch (err) {
      setToast({ message: "Failed to parse file", type: "error" });
    }
  };

  const handleGeneratePolicy = async (scan: Scan) => {
    setGeneratingPolicyId(scan.id);
    try {
      const prompt = generatePrivacyPolicyPrompt(scan.trackers, scan.cookies, scan.url);
      const policy = await askAI(prompt);
      
      setScans((prev) =>
        prev.map((s) => (s.id === scan.id ? { ...s, privacyPolicy: policy } : s))
      );
      setSelectedScan({ ...scan, privacyPolicy: policy });
      setToast({ message: "Privacy policy generated", type: "success" });
    } catch (error) {
      setToast({ message: "Failed to generate policy", type: "error" });
    } finally {
      setGeneratingPolicyId(null);
    }
  };

  const handleExportData = () => {
    const data = JSON.stringify(scans, null, 2);
    navigator.clipboard.writeText(data);
    setToast({ message: "Data copied to clipboard", type: "success" });
  };

  const handleClearAll = () => {
    if (confirm("Are you sure you want to delete all scans?")) {
      setScans([]);
      setToast({ message: "All scans cleared", type: "success" });
    }
  };

  const handleRefreshScan = (id: string) => {
    setLoading(true);
    setTimeout(() => {
      setScans((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, date: new Date().toISOString().split("T")[0], cookies: s.cookies + 1 }
            : s
        )
      );
      setLoading(false);
      setToast({ message: "Scan refreshed", type: "success" });
    }, 800);
  };

  return (
    <div className="min-h-screen bg-base">
      <nav className="sticky top-0 z-40 border-b border-border-default bg-base/80 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1200px] items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent" />
            <span className="text-sm font-semibold text-text-primary">PrivacyScan</span>
          </div>
          
          <div className="flex items-center gap-1">
            {[
              { id: "home", label: "Home", icon: Home },
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  "interactive flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium",
                  activeTab === tab.id
                    ? "bg-accent/10 text-accent"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-[1200px] p-4">
        {activeTab === "home" && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-semibold text-text-primary">Website Scans</h1>
                <p className="text-sm text-text-secondary">Monitor privacy compliance across your digital properties</p>
              </div>
              <button
                onClick={() => setShowNewScanModal(true)}
                className="interactive flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-200 active:scale-95"
              >
                <Plus className="h-4 w-4" />
                New Scan
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
                <input
                  type="text"
                  placeholder="Search scans..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="interactive h-9 w-full rounded-lg border border-border-default bg-bg-raised pl-9 pr-3 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="interactive h-9 rounded-lg border border-border-default bg-bg-raised px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              >
                <option value="date">Sort by Date</option>
                <option value="risk">Sort by Risk</option>
                <option value="trackers">Sort by Trackers</option>
              </select>
            </div>

            <FileUpload onFileSelect={handleFileUpload} />

            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-[320px] rounded-bento bg-bg-raised p-5">
                    <div className="skeleton mb-4 h-10 w-10 rounded-full" />
                    <div className="skeleton mb-2 h-4 w-3/4 rounded" />
                    <div className="skeleton mb-4 h-3 w-1/2 rounded" />
                    <div className="grid grid-cols-2 gap-3">
                      {[...Array(4)].map((_, j) => (
                        <div key={j} className="skeleton h-16 rounded-lg" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredScans.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-bento border border-border-default bg-bg-raised py-16">
                <ScanLine className="mb-4 h-12 w-12 text-text-tertiary" />
                <h3 className="mb-1 text-sm font-medium text-text-primary">No scans yet</h3>
                <p className="mb-4 text-sm text-text-secondary">Add your first website scan to get started</p>
                <button
                  onClick={() => setShowNewScanModal(true)}
                  className="interactive rounded-full bg-accent px-4 py-2 text-sm font-medium text-black hover:bg-accent-hover"
                >
                  Start First Scan
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredScans.map((scan) => (
                  <ScanCard
                    key={scan.id}
                    scan={scan}
                    onDelete={handleDeleteScan}
                    onGeneratePolicy={handleGeneratePolicy}
                    isGenerating={generatingPolicyId === scan.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <h1 className="text-xl font-semibold text-text-primary">Compliance Dashboard</h1>
            
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Scans", value: stats.total, icon: ScanLine, color: "text-accent" },
                { label: "High Risk Sites", value: stats.highRisk, icon: AlertCircle, color: "text-error" },
                { label: "Avg Trackers", value: stats.avgTrackers, icon: Shield, color: "text-warning" },
                { label: "Compliance Rate", value: `${stats.complianceRate}%`, icon: CheckCircle2, color: "text-success" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-bento border border-border-default bg-bg-raised p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-text-secondary">{stat.label}</span>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                  </div>
                  <p className="text-2xl font-semibold text-text-primary">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-bento border border-border-default bg-bg-raised p-5">
              <h3 className="mb-4 text-sm font-medium text-text-primary">Risk Distribution</h3>
              <div className="space-y-3">
                {["high", "medium", "low"].map((risk) => {
                  const count = scans.filter((s) => s.riskScore === risk).length;
                  const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
                  return (
                    <div key={risk} className="flex items-center gap-3">
                      <span className="w-12 text-xs font-medium capitalize text-text-secondary">{risk}</span>
                      <div className="flex-1 rounded-full bg-bg-base">
                        <div
                          className={cn(
                            "h-2 rounded-full",
                            risk === "high" ? "bg-error" : risk === "medium" ? "bg-warning" : "bg-success"
                          )}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-xs text-text-tertiary">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-bento border border-border-default bg-bg-raised p-5">
              <h3 className="mb-4 text-sm font-medium text-text-primary">Recent Activity</h3>
              <div className="space-y-2">
                {scans.slice(0, 5).map((scan) => (
                  <div key={scan.id} className="flex items-center justify-between rounded-lg bg-bg-base px-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-2 w-2 rounded-full",
                        scan.riskScore === "high" ? "bg-error" : scan.riskScore === "medium" ? "bg-warning" : "bg-success"
                      )} />
                      <span className="text-sm text-text-primary">{scan.url.replace(/^https?:\/\//, "")}</span>
                    </div>
                    <span className="text-xs text-text-tertiary">{formatDate(scan.date)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="mx-auto max-w-2xl space-y-6">
            <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
            
            <div className="space-y-4 rounded-bento border border-border-default bg-bg-raised p-5">
              <h2 className="text-sm font-medium text-text-primary">Appearance</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-primary">Dark Mode</p>
                  <p className="text-xs text-text-tertiary">Toggle between light and dark themes</p>
                </div>
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="interactive flex h-8 w-14 items-center rounded-full bg-bg-base px-1 transition-colors"
                >
                  <div className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full bg-accent transition-transform",
                    isDarkMode ? "translate-x-6" : "translate-x-0"
                  )}>
                    {isDarkMode ? <Moon className="h-3 w-3 text-black" /> : <Sun className="h-3 w-3 text-black" />}
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-bento border border-border-default bg-bg-raised p-5">
              <h2 className="text-sm font-medium text-text-primary">Profile</h2>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g., John Doe"
                  className="interactive h-9 w-full rounded-lg border border-border-default bg-bg-base px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-4 rounded-bento border border-border-default bg-bg-raised p-5">
              <h2 className="text-sm font-medium text-text-primary">Data Management</h2>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={handleExportData}
                  className="interactive flex flex-1 items-center justify-center gap-2 rounded-lg border border-border-default py-2 text-sm font-medium text-text-primary hover:bg-bg-hover"
                >
                  <Download className="h-4 w-4" />
                  Export Data
                </button>
                <button
                  onClick={handleClearAll}
                  className="interactive flex flex-1 items-center justify-center gap-2 rounded-lg border border-error/30 py-2 text-sm font-medium text-error hover:bg-error/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Scans
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {showNewScanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-bento border border-border-default bg-bg-raised p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">New Website Scan</h2>
              <button
                onClick={() => setShowNewScanModal(false)}
                className="interactive rounded p-1 text-text-tertiary hover:text-text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleNewScanSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-text-secondary">Website URL</label>
                <input
                  type="text"
                  value={newScanUrl}
                  onChange={(e) => setNewScanUrl(e.target.value)}
                  placeholder="e.g., https://example.com"
                  className={cn(
                    "interactive h-9 w-full rounded-lg border bg-bg-base px-3 text-sm text-text-primary focus:outline-none",
                    urlError ? "border-error" : "border-border-default focus:border-accent"
                  )}
                />
                {urlError && <p className="mt-1 text-xs text-error">{urlError}</p>}
              </div>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewScanModal(false)}
                  className="interactive flex-1 rounded-lg border border-border-default py-2 text-sm font-medium text-text-primary hover:bg-bg-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="interactive flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-black hover:bg-accent-hover disabled:opacity-50"
                >
                  {loading ? "Scanning..." : "Start Scan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedScan?.privacyPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-bento border border-border-default bg-bg-raised p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">Generated Privacy Policy</h2>
              <button
                onClick={() => setSelectedScan(null)}
                className="interactive rounded p-1 text-text-tertiary hover:text-text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="prose prose-invert max-w-none">
              <pre className="whitespace-pre-wrap rounded-lg bg-bg-base p-4 text-sm text-text-secondary">
                {selectedScan.privacyPolicy}
              </pre>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(selectedScan.privacyPolicy || "");
                setToast({ message: "Policy copied to clipboard", type: "success" });
              }}
              className="interactive mt-4 w-full rounded-lg bg-accent py-2 text-sm font-medium text-black hover:bg-accent-hover"
            >
              Copy to Clipboard
            </button>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}