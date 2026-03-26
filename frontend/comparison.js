document.addEventListener('DOMContentLoaded', () => {
    const dropZoneA = document.getElementById('drop-zone-a');
    const dropZoneB = document.getElementById('drop-zone-b');
    const fileInputA = document.getElementById('file-a');
    const fileInputB = document.getElementById('file-b');
    const infoA = document.getElementById('info-a');
    const infoB = document.getElementById('info-b');
    const compareBtn = document.getElementById('compare-btn');
    const loadingState = document.getElementById('loading-state');
    const resultContainer = document.getElementById('comparison-result');

    // Initial state: Disable button until both artifacts are digitized
    compareBtn.disabled = true;
    compareBtn.style.opacity = "0.5";
    compareBtn.style.cursor = "not-allowed";

    const checkReadyState = () => {
        if (fileInputA.files.length > 0 && fileInputB.files.length > 0) {
            compareBtn.disabled = false;
            compareBtn.style.opacity = "1";
            compareBtn.style.cursor = "pointer";
            compareBtn.classList.add('pulse-animation'); // Optional: defined in CSS or inline
        }
    };

    const handleUpload = (zone, input, info) => {
        zone.addEventListener('click', (e) => {
            // Prevent recursive triggering if the input itself is within the zone
            if (e.target !== input) {
                input.click();
            }
        });

        input.addEventListener('change', () => {
            if (input.files.length > 0) {
                const fileName = input.files[0].name;
                info.innerHTML = `<i class="fas fa-check-circle" style="color: #10B981"></i> ${fileName}`;
                zone.style.borderColor = "#10B981";
                zone.style.background = "#F0FDF4";
                checkReadyState();
            }
        });
    };

    handleUpload(dropZoneA, fileInputA, infoA);
    handleUpload(dropZoneB, fileInputB, infoB);

    compareBtn.addEventListener('click', async () => {
        if (fileInputA.files.length === 0 || fileInputB.files.length === 0) {
            alert("Operational Error: Two resume artifacts are required for delta analysis.");
            return;
        }

        const formData = new FormData();
        formData.append("resume_a", fileInputA.files[0]);
        formData.append("resume_b", fileInputB.files[0]);

        loadingState.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        compareBtn.disabled = true;

        try {
            const response = await fetch("http://127.0.0.1:9000/compare", {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                let errorMsg = errorData.error || errorData.detail;
                if (typeof errorMsg === 'object') errorMsg = JSON.stringify(errorMsg);
                throw new Error(errorMsg || `Delta Kernel failure (Status: ${response.status})`);
            }

            const result = await response.json();
            displayComparison(result);

        } catch (error) {
            console.error(error);
            const errorMsg = error.message || "Failed to execute cross-artifact comparison.";
            alert(`Analysis Error: ${errorMsg}`);
        } finally {
            loadingState.classList.add('hidden');
            resultContainer.classList.remove('hidden');
            compareBtn.disabled = false;
        }
    });

    const displayComparison = (data) => {
        resultContainer.innerHTML = `
            <div class="saas-card">
                <h3 style="font-size: 0.875rem; font-weight: 900; margin-bottom: 24px; text-transform: uppercase;">A/B Delta Audit Results</h3>
                <div class="analyze-grid">
                    <div style="padding: 24px; background: #F8FAFC; border-radius: 12px; border: 1px solid var(--border);">
                        <h4 style="font-size: 0.65rem; color: #2563EB; text-transform: uppercase; margin-bottom: 12px;">Candidate A</h4>
                        <div style="font-size: 2rem; font-weight: 900; color: #1E293B;">${data.resume_a.score}%</div>
                        <p style="font-size: 11px; color: #64748B; margin-top: 4px;">Neural Integrity Score</p>
                    </div>
                    <div style="padding: 24px; background: #F8FAFC; border-radius: 12px; border: 1px solid var(--border);">
                        <h4 style="font-size: 0.65rem; color: #2563EB; text-transform: uppercase; margin-bottom: 12px;">Candidate B</h4>
                        <div style="font-size: 2rem; font-weight: 900; color: #1E293B;">${data.resume_b.score}%</div>
                        <p style="font-size: 11px; color: #64748B; margin-top: 4px;">Neural Integrity Score</p>
                    </div>
                </div>
                
                <div style="margin-top: 32px; padding: 20px; background: #EFF6FF; border-radius: 12px; border: 1px solid #DBEAFE;">
                    <h4 style="font-size: 0.75rem; font-weight: 900; color: #1E3A8A; text-transform: uppercase; margin-bottom: 8px;">Artificial Intelligence Verdict</h4>
                    <p style="font-weight: 700; color: #1E40AF;">The algorithm recommends ${data.verdict.winner === 'resume_a' ? 'Candidate A' : 'Candidate B'} for this deployment.</p>
                    <p style="font-size: 12px; color: #60A5FA; margin-top: 8px;">${data.verdict.reason}</p>
                </div>
            </div>
        `;
    };
});
