if (!requireRole("recruiter")) {
    throw new Error("Unauthorized");
}

const params = new URLSearchParams(window.location.search);
const candidateId = params.get("candidate_id");
const analysisId = params.get("analysis_id");

const subtitleEl = document.getElementById("candidateSubtitle");
const detailScore = document.getElementById("detailScore");
const detailEligibility = document.getElementById("detailEligibility");
const detailRole = document.getElementById("detailRole");
const detailExperience = document.getElementById("detailExperience");
const breakdownBody = document.getElementById("breakdownBody");
const careerList = document.getElementById("careerList");
const missingSkills = document.getElementById("missingSkills");
const questionBody = document.getElementById("questionBody");
const roadmapBody = document.getElementById("roadmapBody");
const resumePreview = document.getElementById("resumePreview");

document.getElementById("logoutBtn").addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
});

function parseJsonList(raw) {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return [];
    }
}

function parseJsonObject(raw) {
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (err) {
        return null;
    }
}

function renderBreakdown(breakdown) {
    breakdownBody.innerHTML = "";
    const entries = [
        ["Skill Match", breakdown.skill_match_score],
        ["Experience", breakdown.experience_score],
        ["Projects", breakdown.project_score],
        ["Education", breakdown.education_score],
        ["Resume Quality", breakdown.resume_quality_score],
    ];
    entries.forEach(([label, value]) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${label}</td><td>${Math.round(value || 0)}%</td>`;
        breakdownBody.appendChild(tr);
    });
}

function renderCareer(recs) {
    careerList.innerHTML = "";
    if (!recs.length) {
        careerList.innerHTML = "<p>No recommendations available.</p>";
        return;
    }
    recs.forEach((rec) => {
        const card = document.createElement("div");
        card.className = "recommend-card";
        card.innerHTML = `
            <h4>${rec.role}</h4>
            <p>${rec.match_percentage || 0}% match</p>
            <p>${rec.explanation || ""}</p>
        `;
        careerList.appendChild(card);
    });
}

function renderMissing(skills) {
    missingSkills.innerHTML = "";
    if (!skills.length) {
        missingSkills.innerHTML = "<span class='tag-pill'>No missing skills detected.</span>";
        return;
    }
    skills.forEach((skill) => {
        const span = document.createElement("span");
        span.className = "tag-pill";
        span.textContent = skill;
        missingSkills.appendChild(span);
    });
}

function renderQuestions(questions) {
    questionBody.innerHTML = "";
    const tech = parseJsonList(questions.technical);
    const beh = parseJsonList(questions.behavioral);
    const scen = parseJsonList(questions.scenario);

    const rows = [
        ["Technical", tech],
        ["Behavioral", beh],
        ["Scenario", scen],
    ];

    rows.forEach(([label, list]) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${label}</td>
            <td>${list.length ? list.join("; ") : "No questions available."}</td>
        `;
        questionBody.appendChild(tr);
    });
}

function renderRoadmap(roadmap) {
    roadmapBody.innerHTML = "";
    const plan = parseJsonObject(roadmap.timeline_plan);
    if (!plan) {
        roadmapBody.innerHTML = "<tr><td>No roadmap data available.</td></tr>";
        return;
    }

    const phase1 = plan.phases?.phase_1;
    const phase2 = plan.phases?.phase_2;
    const phase3 = plan.phases?.phase_3;
    const phase4 = plan.phases?.phase_4;

    const summary = [
        `Phase 1: ${(phase1?.skills || []).join(", ")}`,
        `Phase 2: ${((phase2?.mini_projects || []).map((p) => p.title).join(", "))}`,
        `Phase 3: ${(phase3?.certifications || []).join(", ")}`,
        `Phase 4: ${phase4?.timeline?.summary || "8-12 weeks structured plan"}`,
    ].filter(Boolean);

    roadmapBody.innerHTML = `<tr><td>${summary.join(" | ")}</td></tr>`;
}

async function loadCandidateDetail() {
    if (!candidateId) {
        subtitleEl.textContent = "Missing candidate id.";
        return;
    }

    const detail = await authenticatedRequest(`/recruiter/candidate/${candidateId}${analysisId ? `?analysis_id=${analysisId}` : ""}`);

    subtitleEl.textContent = `${detail.candidate.name} • ${detail.candidate.email}`;
    detailScore.textContent = `${Math.round(detail.analysis.ats_score)}%`;
    detailEligibility.textContent = detail.analysis.eligibility_status;
    detailRole.textContent = detail.job.job_title;
    detailExperience.textContent = `${detail.profile.experience_years || 0} yrs`;

    renderBreakdown(detail.analysis.score_breakdown);
    renderCareer(detail.career_recommendations || []);
    renderMissing(detail.growth_roadmap.missing_skills || []);
    renderQuestions(detail.interview_questions || {});
    renderRoadmap(detail.growth_roadmap || {});

    if (detail.profile.resume_text) {
        resumePreview.textContent = detail.profile.resume_text.slice(0, 5000);
    }
}

loadCandidateDetail();
