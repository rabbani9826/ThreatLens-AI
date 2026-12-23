const suspiciousWords = [
    "login",
    "verify",
    "password",
    "banking",
    "free",
    "secure",
    "account",
    "update",
    "signin",
    "confirm",
    "wallet",
    "payment",
    "credential"
];

const shortenerDomains = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "shorturl.at"
];

const trustedBrandNames = [
    "google",
    "paypal",
    "amazon",
    "microsoft",
    "apple",
    "facebook",
    "instagram",
    "netflix"
];

export const analyzeURL = (inputURL) => {
    let score = 0;
    const reasons = [];

    let parsedURL;

    try {
        parsedURL = new URL(inputURL);
    } catch {
        throw new Error("Invalid URL provided");
    }

    if (!["http:", "https:"].includes(parsedURL.protocol)) {
        throw new Error("Only HTTP and HTTPS URLs are allowed");
    }

    const hostname = parsedURL.hostname.toLowerCase();
    const fullURL = inputURL.toLowerCase();

    const addRisk = (points, reason) => {
        score += points;
        reasons.push(reason);
    };

    // 1. HTTPS check
    if (parsedURL.protocol !== "https:") {
        addRisk(15, "Website does not use HTTPS");
    }

    // 2. Suspicious credentials
    if (parsedURL.username || parsedURL.password) {
        addRisk(20, "URL contains suspicious credentials");
    }

    // 3. IP address detection
    const ipPattern = /^\d{1,3}(\.\d{1,3}){3}$/;

    if (ipPattern.test(hostname)) {
        const validIP = hostname.split(".").every(
            part => Number(part) >= 0 && Number(part) <= 255
        );

        if (validIP) {
            addRisk(25, "URL uses an IP address instead of a domain");
        }
    }

    // 4. Suspicious keywords
    suspiciousWords.forEach(word => {
        if (fullURL.includes(word)) {
            addRisk(8, `Suspicious keyword detected: ${word}`);
        }
    });

    // 5. Excessive subdomains
    if (hostname.split(".").length > 4) {
        addRisk(15, "Excessive subdomains detected");
    }

    // 6. URL shortener detection
    if (shortenerDomains.includes(hostname)) {
        addRisk(20, "URL uses a known URL shortening service");
    }

    // 7. Suspicious file extensions
    const suspiciousExtensions = [
        ".exe", ".scr", ".bat", ".cmd", ".apk"
    ];

    if (
        suspiciousExtensions.some(extension =>
            parsedURL.pathname.toLowerCase().endsWith(extension)
        )
    ) {
        addRisk(15, "Potentially risky file extension detected");
    }

    // 8. Long URL detection
    if (inputURL.length > 150) {
        addRisk(10, "Unusually long URL detected");
    }

    // 9. Possible brand impersonation
    const domainParts = hostname.split(".");
    const registeredDomain = domainParts.length >= 2 ?
        domainParts[domainParts.length - 2] :
        hostname;

    const impersonatedBrand = trustedBrandNames.find(
        brand =>
        hostname.includes(brand) &&
        registeredDomain !== brand
    );

    if (impersonatedBrand) {
        addRisk(
            25,
            `Possible brand impersonation: ${impersonatedBrand}`
        );
    }

    // 10. Risk score
    score = Math.min(score, 100);

    let riskLevel;

    if (score >= 70) {
        riskLevel = "High";
    } else if (score >= 40) {
        riskLevel = "Medium";
    } else {
        riskLevel = "Low";
    }

    return {
        risk_score: score,
        risk_level: riskLevel,
        ai_analysis: reasons.length ?
            reasons.join("; ") :
            "No suspicious URL patterns detected by heuristic analysis."
    };
};