if (!requireRole("recruiter")) {
    throw new Error("Unauthorized");
}

const userNameEl = document.getElementById("userName");
const logoutBtn = document.getElementById("logoutBtn");

const metricJobs = document.getElementById("metricJobs");
const metricAnalyzed = document.getElementById("metricAnalyzed");
const metricAvg = document.getElementById("metricAvg");
const metricEligible = document.getElementById("metricEligible");

const rankingBody = document.getElementById("rankingBody");
const compareBtn = document.getElementById("compareBtn");
const comparisonBody = document.getElementById("comparisonBody");
const comparisonSummary = document.getElementById("comparisonSummary");
const autoRefreshToggle = document.getElementById("autoRefreshToggle");
const jobRoleSelect = document.getElementById("jobRoleSelect");
const candidateNameInput = document.getElementById("candidateName");
const resumeFileInput = document.getElementById("resumeFile");
const analyzeResumeBtn = document.getElementById("analyzeResumeBtn");
const uploadStatus = document.getElementById("uploadStatus");
const roleNameInput = document.getElementById("roleName");
const roleDescriptionInput = document.getElementById("roleDescription");
const createRoleBtn = document.getElementById("createRoleBtn");
const roleStatus = document.getElementById("roleStatus");
const apiStatus = document.getElementById("apiStatus");

let recruiterId = null;
let charts = {};
let rankingData = [];
let refreshTimer = null;

userNameEl.textContent = localStorage.getItem("auth_name") || "Recruiter";
logoutBtn.addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
});

async function loadRecruiterProfile() {
    const profile = await authenticatedRequest("/recruiter/profile");
    recruiterId = profile?.recruiter_id;
}

async function loadJobs() {
    if (!jobRoleSelect) return;
    let roles = [];
    try {
        roles = await authenticatedRequest("/job-roles");
    } catch (error) {
        if (roleStatus) {
            roleStatus.textContent = error.message || "Unable to load job roles.";
        }
        if (apiStatus) {
            apiStatus.textContent = `Job roles error: ${error.message || "Unable to load roles."}`;
            apiStatus.classList.remove("hidden");
        }
        jobRoleSelect.innerHTML = '<option value="">Select role</option>';
        if (analyzeResumeBtn) analyzeResumeBtn.disabled = true;
        return;
    }
    if (!roles.length) {
        jobRoleSelect.innerHTML = '<option value="">No roles found</option>';
        if (analyzeResumeBtn) analyzeResumeBtn.disabled = true;
        return;
    }
    jobRoleSelect.innerHTML = '<option value="">Select role</option>';
    roles.forEach((role) => {
        const option = document.createElement("option");
        option.value = role.id;
        option.textContent = role.role_name;
        jobRoleSelect.appendChild(option);
    });
    if (analyzeResumeBtn) analyzeResumeBtn.disabled = false;
}

async function loadSummary() {
    try {
        const summary = await authenticatedRequest("/dashboard-metrics");
        metricJobs.textContent = summary.total_resumes || 0;
        metricAnalyzed.textContent = summary.avg_ats || summary.average_ats_score || 0;
        metricAvg.textContent = summary.eligible_count || summary.eligible_candidates || 0;
        metricEligible.textContent = summary.top_skill_gap || "None";
        if (apiStatus) {
            apiStatus.classList.add("hidden");
        }
    } catch (_) {
        metricJobs.textContent = 0;
        metricAnalyzed.textContent = 0;
        metricAvg.textContent = 0;
        metricEligible.textContent = "None";
    }
}

function badgeClass(status) {
    if (status === "Eligible" || status === "Highly Eligible") return "badge-pill badge-eligible";
    if (status === "Partially Eligible") return "badge-pill badge-partial";
    return "badge-pill badge-reject";
}

function renderRanking() {
    rankingBody.innerHTML = "";
    if (!rankingData.length) {
        rankingBody.innerHTML = '<tr><td colspan="7" class="empty-row">No resumes available.</td></tr>';
        return;
    }

    rankingData.forEach((row) => {
        const hasRisk = row.keyword_stuffing_flag;
        const missingCount = row.missing_skills ? row.missing_skills.length : 0;
        const riskBadge = hasRisk ? '<span class="badge-pill badge-risk">Risk</span>' : "";
        const warningIcon = missingCount ? '<span class="warning-icon" title="Missing critical skills">!</span>' : "";
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><input type="checkbox" class="compare-check" data-id="${row.id}"></td>
            <td>${row.candidate_name}</td>
            <td>${row.role_name}</td>
            <td>${Math.round(row.ats_score)}%</td>
            <td><span class="${badgeClass(row.eligibility_status)}">${row.eligibility_status}</span> ${riskBadge} ${warningIcon}</td>
            <td>${Math.round(row.skill_match_score)}%</td>
            <td>${Math.round(row.experience_score)}%</td>
        `;
        rankingBody.appendChild(tr);
    });
}

async function loadRanking() {
    let data = [];
    try {
        data = await authenticatedRequest("/resumes");
    } catch (error) {
        rankingBody.innerHTML = '<tr><td colspan="7" class="empty-row">Unable to load resumes.</td></tr>';
        if (apiStatus) {
            apiStatus.textContent = `Resume fetch error: ${error.message || "Unable to load resumes."}`;
            apiStatus.classList.remove("hidden");
        }
        return;
    }
    rankingData = data || [];
    renderRanking();
}

function destroyCharts() {
    Object.values(charts).forEach((chart) => chart?.destroy());
    charts = {};
}

async function loadAnalytics() {
    destroyCharts();

    let scoreData, missingData, monthlyData, roleData;
    try {
        scoreData = await authenticatedRequest("/analytics/score-distribution");
        missingData = await authenticatedRequest("/analytics/missing-skills");
        monthlyData = await authenticatedRequest("/analytics/monthly-trend");
        roleData = await authenticatedRequest("/analytics/role-popularity");
    } catch (_) {
        return;
    }

    charts.score = new Chart(document.getElementById("chartScoreDistribution"), {
        type: "bar",
        data: {
            labels: scoreData.labels,
            datasets: [{ label: "Candidates", data: scoreData.values, backgroundColor: "#60a5fa" }],
        },
        options: { responsive: true, plugins: { legend: { display: false } } },
    });

    charts.missing = new Chart(document.getElementById("chartMissingSkills"), {
        type: "bar",
        data: {
            labels: missingData.labels,
            datasets: [{ label: "Occurrences", data: missingData.values, backgroundColor: "#f59e0b" }],
        },
        options: { responsive: true, plugins: { legend: { display: false } } },
    });

    charts.monthly = new Chart(document.getElementById("chartMonthlyTrend"), {
        type: "line",
        data: {
            labels: monthlyData.labels,
            datasets: [{
                label: "Resumes",
                data: monthlyData.values,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.2)",
                tension: 0.3,
                fill: true,
            }],
        },
        options: { responsive: true, plugins: { legend: { display: false } } },
    });

    charts.roles = new Chart(document.getElementById("chartRolePopularity"), {
        type: "doughnut",
        data: {
            labels: roleData.labels,
            datasets: [{ data: roleData.values, backgroundColor: ["#2563eb", "#60a5fa", "#93c5fd", "#bfdbfe"] }],
        },
        options: { responsive: true, plugins: { legend: { position: "bottom" } } },
    });
}

function selectedResumeIds() {
    return Array.from(document.querySelectorAll(".compare-check"))
        .filter((input) => input.checked)
        .map((input) => Number(input.dataset.id));
}

function updateCompareButton() {
    const selected = selectedResumeIds();
    compareBtn.disabled = selected.length < 2 || selected.length > 3;
}

async function runComparison() {
    console.log("Starting comparison...");
    const resumeIds = selectedResumeIds();
    console.log("Selected resume IDs:", resumeIds);
    
    if (resumeIds.length < 2 || resumeIds.length > 3) {
        comparisonBody.innerHTML = '<tr><td colspan="6" class="empty-row">Select 2-3 candidates to compare.</td></tr>';
        return;
    }

    try {
        console.log("Sending compare request with IDs:", resumeIds);
        const result = await authenticatedRequest("/compare-resumes", "POST", { resume_ids: resumeIds });
        console.log("Comparison result:", result);
        
        const candidates = result.candidates || [];
        if (!candidates.length) {
            comparisonBody.innerHTML = '<tr><td colspan="6" class="empty-row">No data available for comparison.</td></tr>';
            return;
        }

        const maxAts = Math.max(...candidates.map((c) => c.ats_score || 0));
        const maxSkill = Math.max(...candidates.map((c) => c.skill_match_score || 0));
        const maxExp = Math.max(...candidates.map((c) => c.experience_score || 0));

        comparisonBody.innerHTML = "";
        candidates.forEach((c) => {
            const missing = c.missing_skills && c.missing_skills.length
                ? c.missing_skills.map((s) => `<span class="tag-pill danger">${s}</span>`).join(" ")
                : "<span class=\"tag-pill\">None</span>";
            const risk = c.keyword_stuffing_flag ? "<span class=\"risk-flag\">Suspicious</span>" : "Clear";
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${c.name || c.candidate_name}</td>
                <td class="${c.ats_score === maxAts ? "compare-best" : ""}">${Math.round(c.ats_score || 0)}%</td>
                <td class="${c.skill_match_score === maxSkill ? "compare-best" : ""}">${Math.round(c.skill_match_score || 0)}%</td>
                <td class="${c.experience_score === maxExp ? "compare-best" : ""}">${Math.round(c.experience_score || 0)}%</td>
                <td>${missing}</td>
                <td>${risk}</td>
            `;
            comparisonBody.appendChild(tr);
        });

        comparisonSummary.innerHTML = `
            <div class="recommend-card">
                <h4>Best Overall</h4>
                <p>${result.best_overall || "N/A"}</p>
            </div>
            <div class="recommend-card">
                <h4>Recommendation</h4>
                <p>${result.recommendation || "N/A"}</p>
            </div>
            <div class="recommend-card">
                <h4>Summary</h4>
                <p>${result.comparison_summary || "N/A"}</p>
            </div>
            <div class="recommend-card">
                <h4>Risk Analysis</h4>
                <p>${result.risk_analysis || "N/A"}</p>
            </div>
        `;
    } catch (error) {
        console.error("Comparison error:", error);
        comparisonBody.innerHTML = `<tr><td colspan="6" class="empty-row">Error: ${error.message}</td></tr>`;
    }
}

function setupAutoRefresh() {
    if (refreshTimer) {
        clearInterval(refreshTimer);
    }
    if (!autoRefreshToggle) {
        return;
    }
    if (autoRefreshToggle.checked) {
        refreshTimer = setInterval(async () => {
            await loadSummary();
            await loadRanking();
            await loadAnalytics();
        }, 10000);
    }
}

async function analyzeResume() {
    console.log("Starting analyzeResume function");
    if (!jobRoleSelect || !candidateNameInput || !resumeFileInput) {
        console.error("Missing required elements:", { jobRoleSelect, candidateNameInput, resumeFileInput });
        return;
    }

    const jobRoleId = jobRoleSelect.value;
    const candidateName = candidateNameInput.value.trim();
    const file = resumeFileInput.files[0];

    console.log("Form values:", { jobRoleId, candidateName, file });

    if (!candidateName) {
        uploadStatus.textContent = "Enter candidate name.";
        return;
    }
    if (!jobRoleId) {
        uploadStatus.textContent = "Select a job role.";
        return;
    }
    if (!file) {
        uploadStatus.textContent = "Choose a PDF resume.";
        return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf")) {
        uploadStatus.textContent = "Only PDF files are allowed.";
        return;
    }

    uploadStatus.textContent = "Analyzing...";
    analyzeResumeBtn.disabled = true;
    
    const formData = new FormData();
    formData.append("job_role_id", jobRoleId);
    formData.append("candidate_name", candidateName);
    formData.append("file", file);

    try {
        console.log("Sending request to /analyze-resume");
        const response = await authenticatedRequest("/analyze-resume", "POST", formData, true);
        console.log("Analysis response:", response);
        
        uploadStatus.textContent = "Analysis complete.";
        candidateNameInput.value = "";
        resumeFileInput.value = "";
        if (apiStatus) {
            apiStatus.classList.add("hidden");
        }
        if (response && response.id) {
            const roleName = response.role_name || jobRoleSelect.options[jobRoleSelect.selectedIndex]?.textContent || "Role";
            const row = {
                id: response.id,
                candidate_name: response.candidate_name || candidateName,
                role_name: roleName,
                ats_score: response.ats_score || 0,
                skill_match_score: response.skill_match || response.skill_match_score || 0,
                experience_score: response.experience_score || 0,
                eligibility_status: response.eligibility_status || "Unknown",
                missing_skills: response.missing_skills || [],
                keyword_stuffing_flag: response.keyword_stuffing_flag || false,
            };
            rankingData = [row, ...rankingData];
            renderRanking();
        }
        await loadSummary();
        await loadRanking();
        await loadAnalytics();
    } catch (error) {
        console.error("Analyze resume error:", error);
        uploadStatus.textContent = error.message || "Upload failed.";
        if (apiStatus) {
            apiStatus.textContent = `Analyze error: ${error.message || "Upload failed."}`;
            apiStatus.classList.remove("hidden");
        }
    } finally {
        analyzeResumeBtn.disabled = false;
    }
}

async function createJobRole() {
    if (!roleNameInput || !roleDescriptionInput) return;
    const roleName = roleNameInput.value.trim();
    const roleDescription = roleDescriptionInput.value.trim();
    if (!roleName) {
        roleStatus.textContent = "Enter a role name.";
        return;
    }
    if (!roleDescription) {
        roleStatus.textContent = "Add a job description.";
        return;
    }
    roleStatus.textContent = "Saving role...";
    try {
        await authenticatedRequest("/job-roles", "POST", {
            role_name: roleName,
            job_description: roleDescription,
        });
        roleStatus.textContent = "Role created.";
        roleNameInput.value = "";
        roleDescriptionInput.value = "";
        await loadJobs();
    } catch (error) {
        roleStatus.textContent = error.message || "Failed to create role.";
    }
}

(async function init() {
    try {
        await loadRecruiterProfile();
    } catch (_) {
        // ignore profile failures
    }
    await loadJobs();
    await loadSummary();
    await loadRanking();
    await loadAnalytics();

    rankingBody.addEventListener("change", (event) => {
        if (event.target.classList.contains("compare-check")) {
            updateCompareButton();
        }
    });
    compareBtn.addEventListener("click", runComparison);
    updateCompareButton();

    if (autoRefreshToggle) {
        autoRefreshToggle.addEventListener("change", setupAutoRefresh);
    }
    setupAutoRefresh();

    if (analyzeResumeBtn) {
        analyzeResumeBtn.addEventListener("click", analyzeResume);
    }

    if (createRoleBtn) {
        createRoleBtn.addEventListener("click", createJobRole);
    }
})();
