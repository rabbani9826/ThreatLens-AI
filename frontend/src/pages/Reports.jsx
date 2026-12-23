import { useCallback, useEffect, useState } from "react";

import {
  FileText,
  Download,
  RefreshCw,
  ShieldCheck,
  Clock,
  Globe,
  AlertCircle,
} from "lucide-react";

import { jsPDF } from "jspdf";
import API from "../services/api";

function Reports() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

const fetchReports = useCallback(async () => {
  try {
    const response = await API.get("/scans/history");

    const data = response.data;

    const reportData = Array.isArray(data)
      ? data
      : Array.isArray(data?.scans)
      ? data.scans
      : Array.isArray(data?.data)
      ? data.data
      : [];

    setScans(reportData);
    setError("");

  } catch (err) {
    console.error("Reports fetching error:", err);

    setError(
      err.response?.data?.message ||
      "Unable to load reports. Please try again."
    );

  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    let isActive = true;

    const loadInitialReports = async () => {
      try {
        const response = await API.get("/scans/history");
        const data = response.data;

        const reportData = Array.isArray(data)
          ? data
          : Array.isArray(data?.scans)
          ? data.scans
          : Array.isArray(data?.data)
          ? data.data
          : [];

        if (!isActive) return;

        setScans(reportData);
        setError("");
      } catch (err) {
        if (!isActive) return;

        console.error("Reports fetching error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load reports. Please try again."
        );
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadInitialReports();

    return () => {
      isActive = false;
    };
  }, []);

  // Refresh reports
  const handleRefresh = () => {
  setLoading(true);
  setError("");
  fetchReports();
};

  // Risk classification
  const getRiskClass = (level) => {
    switch (level?.toLowerCase()) {
      case "low":
        return "report-risk-low";

      case "medium":
        return "report-risk-medium";

      case "high":
        return "report-risk-high";

      default:
        return "report-risk-unknown";
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString();
  };

  // Generate professional PDF report
  const downloadReport = (scan) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 18;
      const contentWidth = pageWidth - margin * 2;

      const risk = String(scan.risk_level || "Unknown");
      const normalizedRisk = risk.toLowerCase();
      const score = scan.risk_score ?? "N/A";
      const url = String(scan.url || "Unknown URL");
      const scanId = scan.id ?? "N/A";
      const status = String(scan.status || "Unknown");
      const analysis = String(
        scan.ai_analysis || "No additional AI analysis is available for this scan."
      );
      const scanDate = formatDate(scan.created_at);
      const generatedAt = new Date().toLocaleString();

      const riskColors = {
        low: [22, 163, 74],
        medium: [217, 119, 6],
        high: [220, 38, 38],
      };
      const riskColor = riskColors[normalizedRisk] || [100, 116, 139];

      let y = 57;

      const addPageIfNeeded = (needed = 18) => {
        if (y + needed > pageHeight - 22) {
          doc.addPage();
          y = 22;
          return true;
        }
        return false;
      };

      const addSection = (heading, body) => {
        addPageIfNeeded(30);

        doc.setFillColor(235, 242, 251);
        doc.roundedRect(margin, y - 5, contentWidth, 10, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(28, 83, 145);
        doc.text(heading.toUpperCase(), margin + 3, y + 1);
        y += 13;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(45, 55, 72);

        const lines = doc.splitTextToSize(String(body), contentWidth - 2);
        lines.forEach((line) => {
          addPageIfNeeded(8);
          doc.text(line, margin + 1, y);
          y += 5.2;
        });

        y += 7;
      };

      const addBulletList = (heading, items) => {
        addPageIfNeeded(35);

        doc.setFillColor(235, 242, 251);
        doc.roundedRect(margin, y - 5, contentWidth, 10, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(28, 83, 145);
        doc.text(heading.toUpperCase(), margin + 3, y + 1);
        y += 14;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(45, 55, 72);

        items.forEach((item) => {
          const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 4);
          lines.forEach((line) => {
            addPageIfNeeded(8);
            doc.text(line, margin + 2, y);
            y += 5.2;
          });
          y += 2;
        });

        y += 5;
      };

      // Branded report header
      doc.setFillColor(11, 24, 44);
      doc.rect(0, 0, pageWidth, 43, "F");
      doc.setFillColor(43, 123, 224);
      doc.rect(0, 41, pageWidth, 2, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(21);
      doc.text("THREATLENS AI", margin, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("URL SECURITY ANALYSIS REPORT", margin, 27);
      doc.setTextColor(180, 201, 225);
      doc.setFontSize(8);
      doc.text("Cybersecurity Intelligence Platform", margin, 34);

      // Report metadata
      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text("Security Scan Summary", margin, y);
      y += 12;

      // Risk score panel
      doc.setFillColor(247, 249, 252);
      doc.setDrawColor(220, 228, 238);
      doc.roundedRect(margin, y - 4, contentWidth, 31, 3, 3, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text("RISK LEVEL", margin + 7, y + 5);
      doc.text("RISK SCORE", margin + 78, y + 5);

      doc.setFontSize(15);
      doc.setTextColor(...riskColor);
      doc.text(risk.toUpperCase(), margin + 7, y + 17);

      doc.setTextColor(30, 41, 59);
      doc.text(`${score}${score !== "N/A" ? "/100" : ""}`, margin + 78, y + 17);

      // Score bar when numeric score is available
      const numericScore = Number(score);
      if (Number.isFinite(numericScore)) {
        const barX = margin + 145;
        const barY = y + 11;
        const barW = Math.max(15, contentWidth - 153);
        doc.setFillColor(225, 232, 241);
        doc.roundedRect(barX, barY, barW, 5, 2, 2, "F");
        doc.setFillColor(...riskColor);
        doc.roundedRect(
          barX,
          barY,
          barW * Math.max(0, Math.min(100, numericScore)) / 100,
          5,
          2,
          2,
          "F"
        );
      }
      y += 38;

      addSection("Website URL", url);
      addSection("Scan ID", String(scanId));
      addSection("Scan Date", scanDate);
      addSection("Report Generated", generatedAt);
      addSection("Scan Status", status);

      addSection("AI Security Analysis", analysis);

      // Interpret the stored analysis conservatively.
      const analysisLower = analysis.toLowerCase();
      const vtPending =
        analysisLower.includes("pending") ||
        analysisLower.includes("queued");
      const vtUnavailable =
        analysisLower.includes("unavailable") ||
        analysisLower.includes("could not") ||
        analysisLower.includes("failed");

      let assessment;
      if (vtPending) {
        assessment =
          "The scan record indicates that external threat-intelligence results are pending. Treat this report as provisional until those results are available.";
      } else if (vtUnavailable) {
        assessment =
          "External threat-intelligence results were unavailable for this scan. The displayed classification reflects the analysis recorded by the application.";
      } else {
        assessment =
          `The recorded application assessment is ${risk} with a score of ${score}/100. This is an automated assessment and should be considered alongside other security checks.`;
      }

      addSection("Final Assessment", assessment);

      let recommendations;
      if (normalizedRisk === "high") {
        recommendations = [
          "Avoid visiting the website until its legitimacy has been independently verified.",
          "Do not enter passwords, payment details, or other sensitive information.",
          "Do not download files or follow unexpected links from the website.",
          "Share the URL with your security team for further investigation.",
        ];
      } else if (normalizedRisk === "medium") {
        recommendations = [
          "Verify the domain name and website ownership before interacting with it.",
          "Avoid submitting sensitive information until the site is verified.",
          "Review redirects and unexpected downloads with caution.",
          "Consider running another scan if the website or its content changes.",
        ];
      } else if (normalizedRisk === "low") {
        recommendations = [
          "No significant threats were reported by the available scan results.",
          "Check the domain carefully before entering personal information.",
          "Keep your browser, operating system, and security software updated.",
          "Continue following safe browsing practices; a low score is not a guarantee of safety.",
        ];
      } else {
        recommendations = [
          "Review the available scan findings before visiting the website.",
          "Verify the website independently before sharing sensitive information.",
          "Repeat the scan if additional threat-intelligence results become available.",
        ];
      }

      addBulletList("Security Recommendations", recommendations);

      addSection(
        "Report Disclaimer",
        "This report is generated from the scan information stored by ThreatLens AI at the time of analysis. Automated URL analysis can produce false positives or false negatives and cannot guarantee that a website is safe or malicious. Use independent verification and professional security judgement for important decisions."
      );

      // Footer on every page
      const totalPages = doc.internal.getNumberOfPages();
      for (let page = 1; page <= totalPages; page += 1) {
        doc.setPage(page);
        doc.setDrawColor(220, 228, 238);
        doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(120, 133, 150);
        doc.text("THREATLENS AI  |  CONFIDENTIAL SECURITY REPORT", margin, pageHeight - 10);
        doc.text(`Page ${page} of ${totalPages}`, pageWidth - margin, pageHeight - 10, {
          align: "right",
        });
      }

      const safeName = url
        .replace(/^https?:\/\//, "")
        .replace(/[^a-zA-Z0-9]/g, "_")
        .slice(0, 45);

      doc.save(`ThreatLens_Security_Report_${safeName || "scan"}.pdf`);
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("Unable to generate PDF report. Check the browser console for details.");
    }
  };

  return (
    <section className="reports-page">

      <style>{`
        .reports-page {
          width: 100%;
          color: #f1f5f9;
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }

        .reports-header h1 {
          font-size: 34px;
          margin: 0 0 12px;
        }

        .reports-header h1 span {
          color: #60a5fa;
        }

        .reports-header p {
          color: #94a3b8;
          margin: 0;
        }

        .reports-refresh {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 17px;
          border: 1px solid #29466b;
          border-radius: 9px;
          background: #172b45;
          color: #60a5fa;
          cursor: pointer;
        }

        .reports-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .reports-card {
          background: #141e31;
          border: 1px solid #26364c;
          border-radius: 15px;
          padding: 25px;
        }

        .reports-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .reports-card-header h3 {
          margin: 0 0 8px;
          font-size: 18px;
        }

        .reports-card-header p {
          color: #8194ae;
          font-size: 13px;
          margin: 0;
        }

        .report-item {
          display: grid;
          grid-template-columns: minmax(0, 2fr) 110px 110px 130px;
          align-items: center;
          gap: 18px;
          padding: 19px;
          margin-bottom: 14px;
          background: #101c2e;
          border: 1px solid #26374d;
          border-radius: 13px;
          transition: border-color .2s, transform .2s;
        }

        .report-item:hover {
          border-color: #438be0;
          transform: translateY(-2px);
        }

        .report-website {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .report-icon {
          min-width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1b385a;
          color: #60a5fa;
        }

        .report-website-info {
          min-width: 0;
        }

        .report-website-info strong {
          display: block;
          overflow-wrap: anywhere;
          font-size: 14px;
        }

        .report-date {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 9px;
          color: #91a4bd;
          font-size: 12px;
        }

        .report-meta small {
          display: block;
          color: #8194ae;
          margin-bottom: 10px;
        }

        .report-risk {
          display: inline-block;
          padding: 9px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 700;
        }

        .report-risk-low {
          color: #4ade80;
          background: #123c2c;
        }

        .report-risk-medium {
          color: #fbbf24;
          background: #493716;
        }

        .report-risk-high {
          color: #fb7185;
          background: #481d2b;
        }

        .report-risk-unknown {
          color: #cbd5e1;
          background: #334155;
        }

        .report-download {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          background: #1b385a;
          border: 1px solid #315780;
          color: #93c5fd;
          border-radius: 9px;
          cursor: pointer;
          font-weight: 600;
          white-space: nowrap;
        }

        .report-download:hover {
          background: #245080;
          color: white;
        }

        .reports-empty {
          padding: 65px 15px;
          text-align: center;
          color: #94a3b8;
        }

        .reports-empty svg {
          color: #60a5fa;
          margin-bottom: 15px;
        }

        .reports-empty h3 {
          color: #e2e8f0;
          margin-bottom: 9px;
        }

        .reports-error {
          padding: 18px;
          border: 1px solid #783b48;
          background: #351d29;
          border-radius: 10px;
          color: #fda4af;
          margin-bottom: 20px;
        }

        .reports-loading {
          padding: 55px;
          text-align: center;
          color: #93c5fd;
        }

        .reports-spinning {
          animation: reports-spin 1s linear infinite;
        }

        @keyframes reports-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 850px) {
          .report-item {
            grid-template-columns: 1fr 1fr;
          }

          .report-website {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 480px) {
          .reports-card {
            padding: 15px;
          }

          .report-item {
            grid-template-columns: 1fr 1fr;
            gap: 14px;
          }

          .report-download {
            grid-column: 1 / -1;
          }

          .reports-header h1 {
            font-size: 27px;
          }
        }
      `}</style>

      {/* Header */}
      <div className="reports-header">

        <div>
          <div className="welcome-tag">
            <FileText size={14} />
            SECURITY REPORTS
          </div>

          <h1>
            Security <span>Reports</span>
          </h1>

          <p>
            View and download your URL security analysis reports.
          </p>
        </div>

        <button
          className="reports-refresh"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "reports-spinning" : ""}
          />

          {loading ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      {/* Error */}
      {error && (
        <div className="reports-error">
          <AlertCircle size={18} />
          {" "}{error}
          <button
            onClick={handleRefresh}
            style={{
              marginLeft: 12,
              background: "transparent",
              border: "none",
              color: "#93c5fd",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      )}

      {/* Main reports card */}
      <div className="reports-card">

        <div className="reports-card-header">

          <div>
            <h3>Generated Reports</h3>
            <p>Your previous URL security analysis</p>
          </div>

          <span style={{ color: "#60a5fa", fontSize: 13 }}>
            {scans.length} Reports
          </span>

        </div>

        {/* Loading */}
        {loading ? (

          <div className="reports-loading">
            <RefreshCw
              size={30}
              className="reports-spinning"
            />
            <p>Loading security reports...</p>
          </div>

        ) : scans.length === 0 ? (

          /* Empty state */
          <div className="reports-empty">
            <FileText size={45} />

            <h3>No Reports Available</h3>

            <p>
              Scan a URL to generate your first security report.
            </p>
          </div>

        ) : (

          /* Reports list */
          scans.map((scan) => (

            <div
              className="report-item"
              key={scan.id}
            >

              {/* Website */}
              <div className="report-website">

                <div className="report-icon">
                  <ShieldCheck size={25} />
                </div>

                <div className="report-website-info">

                  <strong>
                    <Globe
                      size={14}
                      style={{
                        display: "inline",
                        marginRight: 6,
                        color: "#60a5fa",
                      }}
                    />

                    {scan.url || "Unknown URL"}
                  </strong>

                  <div className="report-date">
                    <Clock size={14} />
                    {formatDate(scan.created_at)}
                  </div>

                </div>

              </div>

              {/* Risk level */}
              <div className="report-meta">

                <small>Risk Level</small>

                <span
                  className={`report-risk ${getRiskClass(
                    scan.risk_level
                  )}`}
                >
                  {scan.risk_level || "Unknown"}
                </span>

              </div>

              {/* Risk score */}
              <div className="report-meta">

                <small>Risk Score</small>

                <strong>
                  {scan.risk_score ?? "N/A"}
                  {scan.risk_score != null ? "/100" : ""}
                </strong>

              </div>

              {/* Download */}
              <button
                className="report-download"
                onClick={() => downloadReport(scan)}
                title="Download PDF report"
              >
                <Download size={17} />
                Download
              </button>

            </div>

          ))

        )}

      </div>

    </section>
  );
}

export default Reports;
