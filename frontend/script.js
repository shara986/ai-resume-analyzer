
// Drag & Drop / File Upload Logic
const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("resumeInput");
const fileInfo = document.getElementById("file-info");
const analyzeBtn = document.getElementById("analyze-btn");

if (dropZone) {
    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.style.borderColor = "#2563EB";
        dropZone.style.background = "#EFF6FF";
    });

    dropZone.addEventListener("dragleave", () => {
        dropZone.style.borderColor = "#E2E8F0";
        dropZone.style.background = "#F8FAFC";
    });

    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        handleFiles(files);
    });

    dropZone.addEventListener("click", () => fileInput.click());
}

if (fileInput) {
    fileInput.addEventListener("change", function () {
        handleFiles(this.files);
    });
}

function handleFiles(files) {
    if (files.length > 0 && files[0].type === "application/pdf") {
        fileInfo.innerHTML = `<i class="fas fa-check-circle" style="color: #10B981"></i> ${files[0].name}`;
        fileInfo.className = "file-info";
        fileInfo.style.marginTop = "15px";
        fileInfo.style.display = "inline-block";
        fileInput.files = files;
    } else {
        alert("System Error: Only PDF files are supported for AI audit.");
    }
}

// Analysis Execution
if (analyzeBtn) {
    analyzeBtn.addEventListener("click", async () => {
        const jobDesc = document.getElementById("job-description").value;

        if (fileInput.files.length === 0 || jobDesc.length < 50) {
            alert("Operational Error: Missing required candidate artifact or JD parameters.");
            return;
        }

        const formData = new FormData();
        formData.append("file", fileInput.files[0]);
        formData.append("job_description", jobDesc);

        // UI Loading State
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Executing Neural Extraction...';
        analyzeBtn.style.opacity = "0.7";

        try {
            const endpoints = [
                "http://127.0.0.1:9000/analyze",
                "http://127.0.0.1:8000/analyze"
            ];
            let response = null;
            let lastFetchError = null;

            for (const url of endpoints) {
                try {
                    response = await fetch(url, {
                        method: "POST",
                        body: formData
                    });
                    break;
                } catch (fetchError) {
                    lastFetchError = fetchError;
                }
            }

            if (!response) {
                throw new Error(`Could not connect to AI API on ports 9000/8000. ${lastFetchError?.message || ""}`.trim());
            }

            let data = null;
            const contentType = response.headers.get("content-type") || "";
            if (contentType.includes("application/json")) {
                data = await response.json();
            } else {
                const text = await response.text();
                throw new Error(`Audit Kernel Error: Non-JSON response (${response.status}) ${text.slice(0, 180)}`);
            }

            if (!response.ok) {
                const apiMessage = data?.detail || data?.message || `HTTP ${response.status}`;
                throw new Error(`Audit Kernel Error: ${apiMessage}`);
            }

            const normalized = data?.results || data;
            if (!normalized || typeof normalized !== "object" || Array.isArray(normalized)) {
                throw new Error("AI engine returned invalid JSON payload.");
            }

            // Save for Dashboard Synchronization
            localStorage.setItem("analysisResult", JSON.stringify(normalized));

            // Redirect to Results Dashboard
            window.location.href = "result.html";

        } catch (error) {
            console.error("AI Engine Failure:", error);
            alert(`Extraction failure: ${error.message}`);
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-microchip"></i> Run AI Evaluation';
            analyzeBtn.style.opacity = "1";
        }
    });
}
