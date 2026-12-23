import { pool } from "../config/db.js";
import { analyzeURL } from "../services/threatDetectionService.js";
import { scanWithVirusTotal } from "../services/virusTotalService.js";

// Scan URL
export const scanURL = async(req, res) => {
    try {
        const { url } = req.body;

        if (!url || typeof url !== "string") {
            return res.status(400).json({
                success: false,
                message: "A valid URL is required"
            });
        }

        // Validate URL
        let parsedURL;

        try {
            parsedURL = new URL(url);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid URL provided"
            });
        }

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        // Heuristic analysis
        const heuristicAnalysis = analyzeURL(url);

        // VirusTotal analysis
        let virusTotal = null;
        let virusTotalError = null;

        try {
            virusTotal = await scanWithVirusTotal(url);
        } catch (error) {
            console.error("VirusTotal error:", error.message);
            virusTotalError = error.message;
        }

        // Combine analysis results
        let riskScore = heuristicAnalysis.risk_score;
        let riskLevel = heuristicAnalysis.risk_level;

        const reasons = [heuristicAnalysis.ai_analysis];

        if (virusTotal) {
            if (virusTotal.status === "completed") {
                if (virusTotal.malicious > 0) {
                    riskScore = Math.max(riskScore, 80);

                    reasons.push(
                        `VirusTotal detected ${virusTotal.malicious} malicious engine verdict(s)`
                    );

                } else if (virusTotal.suspicious > 0) {
                    riskScore = Math.max(riskScore, 50);

                    reasons.push(
                        `VirusTotal detected ${virusTotal.suspicious} suspicious engine verdict(s)`
                    );

                } else {
                    reasons.push(
                        "VirusTotal analysis completed without malicious or suspicious engine verdicts"
                    );
                }

            } else {
                reasons.push(
                    `VirusTotal analysis is ${virusTotal.status}. Results are pending.`
                );
            }

        } else {
            reasons.push(
                "VirusTotal unavailable; heuristic analysis was used."
            );
        }

        // Calculate final risk level
        if (riskScore >= 70) {
            riskLevel = "High";
        } else if (riskScore >= 40) {
            riskLevel = "Medium";
        } else {
            riskLevel = "Low";
        }

        // Save scan in PostgreSQL


        const vtStatus = virusTotal && virusTotal.status ? virusTotal.status : "unavailable";

        const vtMalicious = Number(virusTotal ? virusTotal.malicious || 0 : 0);
        const vtSuspicious = Number(virusTotal ? virusTotal.suspicious || 0 : 0);
        const vtHarmless = Number(virusTotal ? virusTotal.harmless || 0 : 0);
        const vtUndetected = Number(virusTotal ? virusTotal.undetected || 0 : 0);
        const vtTotalEngines = Number(virusTotal ? virusTotal.total_engines || 0 : 0);
        const vtAnalysisId = virusTotal ? virusTotal.analysis_id || null : null;



        const result = await pool.query(
            `INSERT INTO scans (
        user_id, url, status, risk_score, risk_level, ai_analysis,
        vt_status, vt_malicious, vt_suspicious, vt_harmless,
        vt_undetected, vt_total_engines, vt_analysis_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING *`, [
                req.user.id,
                url,
                "completed",
                riskScore,
                riskLevel,
                reasons.join("; "),
                vtStatus,
                vtMalicious,
                vtSuspicious,
                vtHarmless,
                vtUndetected,
                vtTotalEngines,
                vtAnalysisId
            ]
        );


        return res.status(201).json({
            success: true,
            message: "URL scan completed successfully",

            scan: result.rows[0],

            threat_intelligence: {
                provider: "VirusTotal",
                status: virusTotal && virusTotal.status ?
                    virusTotal.status : "unavailable",

                malicious: virusTotal ?
                    (virusTotal.malicious || 0) : null,

                suspicious: virusTotal ?
                    (virusTotal.suspicious || 0) : null,

                harmless: virusTotal ?
                    (virusTotal.harmless || 0) : null,

                undetected: virusTotal ?
                    (virusTotal.undetected || 0) : null,

                total_engines: virusTotal ?
                    (virusTotal.total_engines || 0) : null
            },

            ...(virusTotalError && {
                threat_intelligence_warning: virusTotalError
            })
        });

    } catch (error) {
        console.error("URL scan error:", error.message);

        return res.status(500).json({
            success: false,
            message: "URL scanning failed"
        });
    }
};

// Get user's scan history
export const getScanHistory = async(req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM scans
             WHERE user_id = $1
             ORDER BY created_at DESC`, [req.user.id]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            scans: result.rows
        });

    } catch (error) {
        console.error("Scan history error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch scan history"
        });
    }
};