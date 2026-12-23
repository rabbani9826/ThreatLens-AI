
import { useState } from "react";
import { scanURL } from "../services/api";
import {
  Globe,
  ShieldCheck,
  Loader2,
  Search,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

function ScanForm() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();

    if (!url.trim()) {
      setError("Please enter a URL.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await scanURL(url.trim());
      setResult(data);
      setUrl("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to scan URL. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const threat = result?.threat_intelligence;
  const scan = result?.scan;

  return (
    <section className="scanner-section">
      <div className="section-heading">
        <div>
          <div className="heading-icon">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h2>URL Threat Scanner</h2>
            <p>Analyze a URL for suspicious activity and threats.</p>
          </div>
        </div>
        <div className="live-badge">
          <span />
          READY
        </div>
      </div>

      <form className="scanner-form" onSubmit={handleScan}>
        <div className="url-input">
          <Globe size={19} />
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
            <Loader2 size={17} className="spin" />
          ) : (
            <Search size={17} />
          )}
          {loading ? "Scanning..." : "Scan URL"}
        </button>
      </form>

      <div className="scanner-footer">
        <span>
          <ShieldCheck size={12} />
          Secure URL analysis
        </span>
        <span>Heuristics + VirusTotal intelligence</span>
      </div>

      {error && (
        <div className="scan-message error-message">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      {result && scan && (
        <div className="scan-result">
          <div className="result-heading">
            {scan.risk_level === "High" ? (
              <AlertTriangle color="#fb7185" />
            ) : (
              <CheckCircle color="#4ade80" />
            )}
            <h3>Scan completed successfully</h3>
          </div>

          <p className="result-url">{scan.url}</p>

          <div className="result-stats">
            <div>
              <span>Risk Score</span>
              <strong>{scan.risk_score}/100</strong>
            </div>
            <div>
              <span>Risk Level</span>
              <strong>{scan.risk_level}</strong>
            </div>
            <div>
              <span>Malicious</span>
              <strong>{threat?.malicious ?? "N/A"}</strong>
            </div>
            <div>
              <span>Suspicious</span>
              <strong>{threat?.suspicious ?? "N/A"}</strong>
            </div>
          </div>

          <div className="vt-result">
            <strong>VirusTotal Status:</strong>
            {" "}{threat?.status || "Unavailable"}
            <p>
              Engines checked: {threat?.total_engines ?? "N/A"}
            </p>
          </div>

          <p className="analysis-text">
            {scan.ai_analysis}
          </p>
        </div>
      )}
    </section>
  );
}

export default ScanForm;
