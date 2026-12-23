
import { useMemo, useState } from "react";
import {
  History,
  Search,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Globe,
  AlertCircle,
  Eye,
  Shield,
  Activity
} from "lucide-react";

const EMPTY_SCANS = [];

function ScanHistory({ scans, loading = false, onRefresh }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedScan, setSelectedScan] = useState(null);

  const safeScans = Array.isArray(scans) ? scans : EMPTY_SCANS;

  // Search and filter records
  const filteredScans = useMemo(() => {
    return safeScans.filter((scan) => {
      const matchesSearch = scan.url
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        scan.risk_level?.toLowerCase() === filter;

      return matchesSearch && matchesFilter;
    });
  }, [safeScans, search, filter]);

  // Risk styling
  const getRiskClass = (level) => {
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

  // VirusTotal status styling
  const getVTStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "risk-low";
      case "queued":
      case "in-progress":
        return "risk-medium";
      case "unavailable":
        return "risk-high";
      default:
        return "";
    }
  };

  const formatVTStatus = (status) => {
    if (!status) return "Not available";

    return status.replace("-", " ");
  };

  // Summary counts
  const totalScans = safeScans.length;

  const lowRisk = safeScans.filter(
    (scan) => scan.risk_level?.toLowerCase() === "low"
  ).length;

  const mediumRisk = safeScans.filter(
    (scan) => scan.risk_level?.toLowerCase() === "medium"
  ).length;

  const highRisk = safeScans.filter(
    (scan) => scan.risk_level?.toLowerCase() === "high"
  ).length;

  return (
    <section className="history-page">

      {/* Header */}
      <div className="history-header">
        <div>
          <div className="welcome-tag">
            <History size={14} />
            SECURITY ACTIVITY
          </div>

          <h1>
            Scan <span>History</span>
          </h1>

          <p>
            Review and manage your previous URL security scans.
          </p>
        </div>

        <button
          className="history-refresh"
          onClick={onRefresh}
          disabled={loading || !onRefresh}
        >
          <RefreshCw
            size={17}
            className={loading ? "history-spinning" : ""}
          />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="history-stats">

        <div className="history-stat-card">
          <History size={21} />
          <div>
            <h2>{totalScans}</h2>
            <p>Total Scans</p>
          </div>
        </div>

        <div className="history-stat-card">
          <ShieldCheck size={21} />
          <div>
            <h2>{lowRisk}</h2>
            <p>Low Risk</p>
          </div>
        </div>

        <div className="history-stat-card">
          <AlertCircle size={21} />
          <div>
            <h2>{mediumRisk}</h2>
            <p>Medium Risk</p>
          </div>
        </div>

        <div className="history-stat-card">
          <ShieldAlert size={21} />
          <div>
            <h2>{highRisk}</h2>
            <p>High Risk</p>
          </div>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="history-toolbar">

        <div className="history-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search scanned URLs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="history-filter"
        >
          <option value="all">All Risk Levels</option>
          <option value="low">Low Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="high">High Risk</option>
        </select>

      </div>

      {/* Scan Records */}
      <div className="history-table-card">

        <div className="history-table-heading">
          <div>
            <h3>All Scan Records</h3>
            <p>{filteredScans.length} records found</p>
          </div>
        </div>

        {loading ? (
          <div className="history-empty">
            <RefreshCw
              size={28}
              className="history-spinning"
            />
            <p>Loading scan records...</p>
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="history-empty">
            <Globe size={32} />
            <h3>No scan records found</h3>
            <p>
              {safeScans.length === 0
                ? "Scan a URL to create your first record."
                : "Try another search or risk level filter."}
            </p>
          </div>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">

              <thead>
                <tr>
                  <th>Website URL</th>
                  <th>Risk Score</th>
                  <th>Risk Level</th>
                  <th>VirusTotal</th>
                  <th>Scan Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredScans.map((scan) => (
                  <tr key={scan.id}>

                    <td>
                      <div className="history-url">
                        <Globe size={17} />
                        <span>{scan.url}</span>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {scan.risk_score ?? "N/A"}
                        {scan.risk_score != null ? "/100" : ""}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`history-risk ${getRiskClass(
                          scan.risk_level
                        )}`}
                      >
                        {scan.risk_level || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`history-risk ${getVTStatusClass(
                          scan.vt_status
                        )}`}
                      >
                        {formatVTStatus(scan.vt_status)}
                      </span>
                    </td>

                    <td>
                      <div className="history-date">
                        <Clock size={15} />
                        {scan.created_at
                          ? new Date(
                              scan.created_at
                            ).toLocaleString()
                          : "N/A"}
                      </div>
                    </td>

                    <td>
                      <button
                        className="history-view-button"
                        onClick={() => setSelectedScan(scan)}
                        title="View scan details"
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* Scan Details Modal */}
      {selectedScan && (
        <div
          className="history-modal-overlay"
          onClick={() => setSelectedScan(null)}
        >
          <div
            className="history-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="history-modal-header">
              <h2>Scan Details</h2>

              <button
                onClick={() => setSelectedScan(null)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* General Scan Details */}
            <div className="history-detail">
              <span>Website URL</span>
              <strong>{selectedScan.url}</strong>
            </div>

            <div className="history-detail">
              <span>Risk Score</span>
              <strong>
                {selectedScan.risk_score ?? "N/A"}
                {selectedScan.risk_score != null ? "/100" : ""}
              </strong>
            </div>

            <div className="history-detail">
              <span>Risk Level</span>
              <strong
                className={getRiskClass(selectedScan.risk_level)}
              >
                {selectedScan.risk_level || "Unknown"}
              </strong>
            </div>

            <div className="history-detail">
              <span>Scan Date</span>
              <strong>
                {selectedScan.created_at
                  ? new Date(
                      selectedScan.created_at
                    ).toLocaleString()
                  : "N/A"}
              </strong>
            </div>

            {/* VirusTotal Details */}
            <div className="history-vt-section">

              <h3>
                <Shield size={18} />
                VirusTotal Intelligence
              </h3>

              <div className="history-detail">
                <span>Analysis Status</span>
                <strong
                  className={getVTStatusClass(
                    selectedScan.vt_status
                  )}
                >
                  {formatVTStatus(selectedScan.vt_status)}
                </strong>
              </div>

              <div className="history-detail">
                <span>Malicious</span>
                <strong>
                  {selectedScan.vt_status
                    ? selectedScan.vt_malicious ?? 0
                    : "N/A"}
                </strong>
              </div>

              <div className="history-detail">
                <span>Suspicious</span>
                <strong>
                  {selectedScan.vt_status
                    ? selectedScan.vt_suspicious ?? 0
                    : "N/A"}
                </strong>
              </div>

              <div className="history-detail">
                <span>Harmless</span>
                <strong>
                  {selectedScan.vt_status
                    ? selectedScan.vt_harmless ?? 0
                    : "N/A"}
                </strong>
              </div>

              <div className="history-detail">
                <span>Undetected</span>
                <strong>
                  {selectedScan.vt_status
                    ? selectedScan.vt_undetected ?? 0
                    : "N/A"}
                </strong>
              </div>

              <div className="history-detail">
                <span>Total Engines Checked</span>
                <strong>
                  {selectedScan.vt_status
                    ? selectedScan.vt_total_engines ?? 0
                    : "N/A"}
                </strong>
              </div>

              <div className="history-detail">
                <span>Analysis ID</span>
                <strong className="history-analysis-id">
                  {selectedScan.vt_analysis_id || "Not available"}
                </strong>
              </div>

            </div>

            {/* Analysis */}
            <div className="history-detail history-analysis">
              <span>
                <Activity size={15} />
                Analysis
              </span>
              <strong>
                {selectedScan.ai_analysis || "No analysis available"}
              </strong>
            </div>

            <button
              className="history-close-button"
              onClick={() => setSelectedScan(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </section>
  );
}

export default ScanHistory;
