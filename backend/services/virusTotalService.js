const VT_BASE_URL = "https://www.virustotal.com/api/v3";

function delay(ms) {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

export const scanWithVirusTotal = async(inputURL) => {
    const apiKey = process.env.VIRUSTOTAL_API_KEY;

    if (!apiKey) {
        throw new Error("VirusTotal API key is missing");
    }

    const headers = {
        accept: "application/json",
        "x-apikey": apiKey
    };

    // Submit URL
    const formData = new URLSearchParams();
    formData.append("url", inputURL);

    const scanResponse = await fetch(`${VT_BASE_URL}/urls`, {
        method: "POST",
        headers: {
            ...headers,
            "content-type": "application/x-www-form-urlencoded"
        },
        body: formData,
        signal: AbortSignal.timeout(15000)
    });

    if (!scanResponse.ok) {
        const errorText = await scanResponse.text();

        throw new Error(
            "VirusTotal submission failed (" +
            scanResponse.status + "): " + errorText
        );
    }

    const scanData = await scanResponse.json();

    const analysisId = scanData &&
        scanData.data &&
        scanData.data.id;

    if (!analysisId) {
        throw new Error("VirusTotal did not return an analysis ID");
    }

    console.log("VirusTotal analysis submitted:", analysisId);

    // Check analysis status
    async function getAnalysis() {
        const response = await fetch(
            VT_BASE_URL + "/analyses/" + encodeURIComponent(analysisId), {
                method: "GET",
                headers: headers,
                signal: AbortSignal.timeout(15000)
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                "VirusTotal retrieval failed (" +
                response.status + "): " + errorText
            );
        }

        return await response.json();
    }

    // Check up to three times
    for (let attempt = 1; attempt <= 3; attempt++) {
        if (attempt > 1) {
            console.log("Waiting for VirusTotal analysis...");
            await delay(8000);
        }

        const analysisData = await getAnalysis();

        const attributes =
            analysisData &&
            analysisData.data &&
            analysisData.data.attributes ?
            analysisData.data.attributes :
            {};

        const status = attributes.status || "queued";

        console.log("VirusTotal status:", status);

        if (status === "completed") {
            const stats = attributes.stats || {};

            return {
                analysis_id: analysisId,
                status: "completed",
                malicious: Number(stats.malicious || 0),
                suspicious: Number(stats.suspicious || 0),
                harmless: Number(stats.harmless || 0),
                undetected: Number(stats.undetected || 0),
                total_engines: Object.values(stats).reduce(
                    (total, value) => total + Number(value || 0),
                    0
                )
            };
        }
    }

    return {
        analysis_id: analysisId,
        status: "queued",
        malicious: 0,
        suspicious: 0,
        harmless: 0,
        undetected: 0,
        total_engines: 0
    };
};