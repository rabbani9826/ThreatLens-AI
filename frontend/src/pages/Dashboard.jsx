
import { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  History,
  FileText,
  Settings,
  Bell,
  Search,
  ShieldAlert,
  Globe,
  Activity,
  ArrowUpRight,
  LockKeyhole,
  Radar,
  ChevronRight,
  Zap,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";

import API from "../services/api";
import "../App.css";
import ScanHistory from "./ScanHistory";
import Reports from "./Reports";
import SettingsPage from "./Settings";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "URL Scanner", icon: ScanSearch },
  { name: "Scan History", icon: History },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings },
];

function Dashboard({ onLogout }) {
  const [url, setUrl] = useState("");
  const [activeNav, setActiveNav] = useState("Dashboard");

  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    malicious: 0,
    safe: 0,
  });


const latestScan = scans.length > 0 ? scans[0] : null;

const vtCompletedScans = scans.filter(
    (scan) => scan.vt_status === "completed"
).length;

const vtMaliciousTotal = scans.reduce(
    (total, scan) => total + Number(scan.vt_malicious || 0),
    0
);

const vtSuspiciousTotal = scans.reduce(
    (total, scan) => total + Number(scan.vt_suspicious || 0),
    0
);


  // Start with loading enabled.
  // This avoids synchronous setState inside useEffect.
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [scanResult, setScanResult] = useState(null);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await API.get("/scans/history");

      const history = response.data.scans || [];

      setScans(history);

      setStats({
        total: response.data.count || history.length,

        malicious: history.filter(
          (scan) =>
            scan.risk_level?.toLowerCase() === "high"
        ).length,

        safe: history.filter(
          (scan) =>
            scan.risk_level?.toLowerCase() === "low"
        ).length,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setFetching(false);
    }
  }, []);

  // Initial dashboard loading
  useEffect(() => {
  const timer = setTimeout(() => {
    fetchDashboardData();
  }, 0);

  return () => clearTimeout(timer);
}, [fetchDashboardData]);

  // Scan URL
  const handleScan = async (e) => {
    e.preventDefault();

    if (!url.trim()) return;

    setLoading(true);
    setError("");
    setScanResult(null);

    try {
      const response = await API.post("/scans", {
        url: url.trim(),
      });

      const result = response.data;

      setScanResult(result);
      setUrl("");

      await fetchDashboardData();
    } catch (err) {
      console.error("Scan error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to scan URL. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Risk level styling
  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case "high":
        return "risk-high";
      case "medium":
        return "risk-medium";
      case "low":
        return "risk-low";
      default:
        return "";
    }
  };

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={27} />
          </div>

          <div>
            <h2>
              ThreatLens<span> AI</span>
            </h2>
            <p>THREAT INTELLIGENCE</p>
          </div>
        </div>

        <div className="nav-label">MAIN MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activeNav === item.name ? "active" : ""
                }`}
                onClick={() => setActiveNav(item.name)}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {activeNav === item.name && (
                  <ChevronRight
                    size={16}
                    className="nav-arrow"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="protection-card">
            <div className="protection-icon">
              <LockKeyhole size={20} />
            </div>

            <h4>Protection Active</h4>

            <p>Your security workspace is ready.</p>

            <div className="online-status">
              <span></span>
              System interface online
            </div>
          </div>

          <div className="profile">
            <div className="avatar">TL</div>

            <div>
              <h4>ThreatLens User</h4>
              <p>Security Analyst</p>
            </div>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">

            <div className="system-indicator">
              <span></span>
              System Ready
            </div>

            <button
              className="icon-button"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="top-avatar">TL</div>

          </div>
        </header>

        

        {activeNav === "Scan History" ? (
          <ScanHistory
            scans={scans}
            loading={fetching}
            onRefresh={fetchDashboardData}
          />
        ) : activeNav === "Reports" ? (
          <Reports />
        ) : activeNav === "Settings" ? (
          <SettingsPage onLogout={onLogout} />
        ) : (
          <div className="dashboard-content">

            {/* Keep your existing Dashboard content below */}



          {/* Welcome */}
          <section className="welcome-section">

            <div>
              <div className="welcome-tag">
                <Zap size={14} />
                SECURITY INTELLIGENCE PLATFORM
              </div>

              <h1>
                Security <span>Overview</span>
              </h1>

              <p>
                Monitor threats, scan suspicious URLs and
                protect your digital environment.
              </p>
            </div>

            <div className="date-label">
              <Activity size={17} />
              Threat monitoring workspace
            </div>

          </section>

          {/* Statistics */}
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Scans</span>

                <div className="stat-icon purple">
                  <ScanSearch size={20} />
                </div>
              </div>

              <h2>{stats.total}</h2>
              <p>Total URL scans</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Malicious URLs</span>

                <div className="stat-icon red">
                  <ShieldAlert size={20} />
                </div>
              </div>

              <h2>{stats.malicious}</h2>
              <p>High-risk URLs</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Safe URLs</span>

                <div className="stat-icon green">
                  <ShieldCheck size={20} />
                </div>
              </div>

              <h2>{stats.safe}</h2>
              <p>Low-risk URLs</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Threat Intelligence</span>

                <div className="stat-icon blue">
                  <Globe size={20} />
                </div>
              </div>

              <h2>VirusTotal</h2>
              <p>External intelligence provider</p>
            </div>

          </section>

          {/* URL Scanner */}
          <section className="scanner-section">

            <div className="section-heading">

              <div>
                <div className="heading-icon">
                  <Radar size={21} />
                </div>

                <div>
                  <h2>URL Threat Scanner</h2>

                  <p>
                    Analyze a URL for suspicious activity and threats.
                  </p>
                </div>
              </div>

              <span className="live-badge">
                <span></span>
                READY
              </span>

            </div>

            <form
              className="scanner-form"
              onSubmit={handleScan}
            >

              <div className="url-input">
                <Globe size={20} />

                <input
                  type="url"
                  placeholder="Enter website URL (e.g. https://example.com)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              </div>

              <button
                className="scan-button"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} />
                    Scanning...
                  </>
                ) : (
                  <>
                    <ScanSearch size={18} />
                    Scan URL
                  </>
                )}
              </button>

            </form>

            {error && (
              <div className="scan-error">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {/* Scan Result */}
            {scanResult && (
              <div className="scan-result">

                <div className="result-heading">
                  <CheckCircle size={20} />
                  <h3>Scan Completed Successfully</h3>
                </div>

                <p>
                  URL: {scanResult.scan?.url}
                </p>

                <div className="result-grid">

                  <div>
                    <span>Risk Score</span>
                    <strong>
                      {scanResult.scan?.risk_score}/100
                    </strong>
                  </div>

                  <div>
                    <span>Risk Level</span>
                    <strong
                      className={getRiskColor(
                        scanResult.scan?.risk_level
                      )}
                    >
                      {scanResult.scan?.risk_level}
                    </strong>
                  </div>

                  <div>
                    <span>Malicious</span>
                    <strong>
                      {scanResult.threat_intelligence?.malicious ?? "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Suspicious</span>
                    <strong>
                      {scanResult.threat_intelligence?.suspicious ?? "N/A"}
                    </strong>
                  </div>

                </div>

                <div className="result-description">
                  <strong>Analysis:</strong>
                  <p>
                    {scanResult.scan?.ai_analysis}
                  </p>
                </div>

                <div className="result-description">
                  <strong>VirusTotal:</strong>

                  <p>
                    Status: {
                      scanResult.threat_intelligence?.status ||
                      "Unavailable"
                    }
                  </p>

                  <p>
                    Engines checked: {
                      scanResult.threat_intelligence?.total_engines ?? "N/A"
                    }
                  </p>
                </div>

              </div>
            )}

            <div className="scanner-footer">

              <span>
                <LockKeyhole size={14} />
                Secure URL analysis
              </span>

              <span>
                Heuristic + VirusTotal intelligence
              </span>

            </div>

          </section>

          {/* Bottom Panels */}
          <section className="bottom-grid">

            {/* Recent Scans */}
            <div className="panel recent-panel">

              <div className="panel-heading">

                <div>
                  <h3>Recent Scans</h3>
                  <p>Your latest URL security activity</p>
                </div>

                <button
                  className="view-all"
                  onClick={() => setActiveNav("Scan History")}
                >
                  View all
                  <ArrowUpRight size={15} />
                </button>

              </div>

              {fetching ? (
                <div className="empty-state">
                  <RefreshCw size={24} />
                  <p>Loading scan history...</p>
                </div>
              ) : scans.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">
                    <History size={25} />
                  </div>

                  <h4>No scan records found</h4>

                  <p>
                    Your scan history will appear here.
                  </p>

                </div>

              ) : (

                <div className="recent-scan-list">

                  {scans.slice(0, 5).map((scan) => (

                    <div
                      className="recent-scan-item"
                      key={scan.id}
                    >

                      <div className="recent-scan-icon">
                        {scan.risk_level?.toLowerCase() === "high" ? (
                          <XCircle size={19} />
                        ) : (
                          <CheckCircle size={19} />
                        )}
                      </div>

                      <div className="recent-scan-details">

                        <h4>{scan.url}</h4>

                        <p>
                          {new Date(
                            scan.created_at
                          ).toLocaleString()}
                        </p>

                      </div>

                      <span className={getRiskColor(scan.risk_level)}>
                        {scan.risk_level}
                      </span>

                    </div>

                  ))}

                </div>

              )}

            </div>

            {/* Threat Intelligence */}
            <div className="panel intelligence-panel">

              <div className="panel-heading">

                <div>
                  <h3>Threat Intelligence</h3>
                  <p>External security analysis</p>
                </div>

                <Globe
                  size={21}
                  className="intelligence-icon"
                />

              </div>

              <div className="vt-card">

                <div className="vt-logo">VT</div>

                <div>
                  <h4>VirusTotal</h4>
                  <p>Multi-engine URL analysis</p>
                </div>

                <span className="connected-label">
                  INTEGRATED
                </span>

              </div>

              <div className="intelligence-info">

                <div>
                  <span>Provider</span>
                  <strong>VirusTotal API</strong>
                </div>

                <div>
                  <span>Integration</span>
                  <strong className="success-text">
                    Connected
                  </strong>
                </div>

                
<div>
    <span>Latest analysis</span>
    <strong>
        {latestScan?.vt_status || "No analysis yet"}
    </strong>
</div>

<div>
    <span>Completed VT scans</span>
    <strong>{vtCompletedScans}</strong>
</div>

<div>
    <span>Latest engines checked</span>
    <strong>{latestScan?.vt_total_engines ?? "N/A"}</strong>
</div>

<div>
    <span>Total malicious detections</span>
    <strong>{vtMaliciousTotal}</strong>
</div>

<div>
    <span>Total suspicious detections</span>
    <strong>{vtSuspiciousTotal}</strong>
</div>



              </div>

            </div>

          </section>

          {/* Footer */}
          <footer className="footer">
            <span>ThreatLens AI © 2026</span>
            <span>Cybersecurity Intelligence Platform</span>
          </footer>

        </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
