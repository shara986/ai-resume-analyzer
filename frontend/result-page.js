/**
 * ResumeIntel - AI Career Intelligence Report
 * Result Page (Authenticated) JavaScript
 */

if (!requireRole("candidate")) {
    throw new Error("Unauthorized");
}

document.getElementById("logoutBtn")?.addEventListener("click", () => {
    clearSession();
    window.location.href = "login.html";
});

// Export functionality
document.getElementById("export-btn")?.addEventListener("click", () => {
    window.print();
});

const params = new URLSearchParams(window.location.search);
const analysisId = params.get("analysis_id");

const errorMsg = document.getElementById("error-msg");

if (!analysisId) {
    if (errorMsg) {
        errorMsg.textContent = "Missing analysis id.";
        errorMsg.style.display = "block";
    }
} else {
    authenticatedRequest(`/resume/result/${analysisId}`)
        .then((data) => {
            populateResultPage(data);
        })
        .catch((err) => {
            if (errorMsg) {
                errorMsg.textContent = err.message || "Unable to load analysis result.";
                errorMsg.style.display = "block";
            }
        });
}

function populateResultPage(data) {
    // 1. Executive Summary - Score Circle
    const score = Math.round(Number(data.ats_score || 0));
    const scoreProgress = document.getElementById("score-progress");
    const scoreValue = document.getElementById("ats-score");
    
    // Set score color
    let scoreClass = "good";
    if (score >= 80) scoreClass = "excellent";
    else if (score < 50) scoreClass = "needs-work";
    scoreProgress.classList.add(scoreClass);
    
    // Animate score
    let currentScore = 0;
    const animateScore = () => {
        if (currentScore <= score) {
            scoreValue.textContent = currentScore;
            const offset = 283 - (currentScore / 100) * 283;
            scoreProgress.style.strokeDashoffset = offset;
            currentScore++;
            requestAnimationFrame(animateScore);
        }
    };
    setTimeout(animateScore, 300);
    
    // 2. Eligibility Badge
    const badge = document.getElementById("eligibility-badge");
    const status = data.eligibility_status || "Unknown";
    let badgeClass = "";
    let badgeText = "";
    
    if (status === "Highly Eligible" || status === "Eligible") {
        badgeClass = "highly-eligible";
        badgeText = "Highly Eligible";
    } else if (status.includes("Partial") || status.includes("Moderate")) {
        badgeClass = "eligible";
        badgeText = "Eligible";
    } else {
        badgeClass = "not-eligible";
        badgeText = "Needs Improvement";
    }
    
    badge.className = `eligibility-badge ${badgeClass}`;
    badge.querySelector(".badge-text").textContent = badgeText;
    
    // 3. Executive Meta
    document.getElementById("target-role").textContent = data.job_title || "Manual Job Description";
    document.getElementById("analysis-date").textContent = new Date(data.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
    
    // AI Summary
    const summaryText = document.getElementById("ai-summary").querySelector(".summary-text");
    if (score >= 80) {
        summaryText.textContent = "Your resume demonstrates excellent alignment with the target role requirements. You possess most of the critical skills and experience needed. Strong recommendation for interview consideration.";
    } else if (score >= 60) {
        summaryText.textContent = "Your resume shows moderate experience alignment but lacks some critical technical skills required for this role. Skill enhancement is recommended before reapplying.";
    } else {
        summaryText.textContent = "Your resume requires significant improvements to match the target role. Focus on developing core technical skills and gaining relevant experience.";
    }
    
    // 4. Score Breakdown
    const breakdown = data.score_breakdown || {};
    const explanations = data.explanations || {};
    
    const metrics = [
        { id: "skill-match", key: "skill_match_score", label: "Skill Match" },
        { id: "experience", key: "experience_score", label: "Experience" },
        { id: "project", key: "project_score", label: "Projects" },
        { id: "education", key: "education_score", label: "Education" },
        { id: "quality", key: "resume_quality_score", label: "Resume Quality" }
    ];
    
    metrics.forEach((metric, index) => {
        const value = Math.round(Number(breakdown[metric.key] || 0));
        const explanation = explanations[metric.key] || "";
        
        document.getElementById(`${metric.id}-score`).textContent = `${value}%`;
        
        setTimeout(() => {
            document.getElementById(`${metric.id}-fill`).style.width = `${value}%`;
        }, 300 + index * 100);
        
        document.getElementById(`${metric.id}-feedback`).textContent = explanation || getDefaultFeedback(value);
        
        const statusEl = document.getElementById(`${metric.id}-status`);
        if (value >= 75) {
            statusEl.textContent = "Strong";
            statusEl.className = "metric-status strong";
        } else if (value >= 50) {
            statusEl.textContent = "Moderate";
            statusEl.className = "metric-status moderate";
        } else {
            statusEl.textContent = "Needs Improvement";
            statusEl.className = "metric-status needs-improvement";
        }
    });
    
    // 5. Career Recommendations
    const careerGrid = document.getElementById("career-grid");
    const careers = data.career_recommendations || [];
    
    if (careers.length > 0) {
        careerGrid.innerHTML = careers.slice(0, 3).map((rec, index) => {
            const pct = Math.round(Number(rec.match_percentage || 0));
            const matched = (rec.matched_skills || []).slice(0, 4);
            const missing = (rec.missing_skills || []).slice(0, 4);
            
            return `
                <div class="career-card ${index === 0 ? 'featured' : ''}">
                    <div class="career-header">
                        <span class="career-role">${rec.recommended_role}</span>
                        <span class="career-match" style="color: ${pct >= 70 ? '#10b981' : '#f59e0b'}">${pct}% Match</span>
                    </div>
                    <p class="career-desc">${rec.explanation || ""}</p>
                    <div class="career-skills">
                        ${matched.map(s => `<span class="skill-chip matched">${s}</span>`).join("")}
                        ${missing.map(s => `<span class="skill-chip missing">${s}</span>`).join("")}
                    </div>
                </div>
            `;
        }).join("");
    } else {
        careerGrid.innerHTML = '<p style="text-align: center; color: #64748B;">No career recommendations available.</p>';
    }
    
    // 6. Interview Questions
    const interview = data.interview_questions || {};
    
    const techQuestions = interview.technical_questions || [];
    const behavioralQuestions = interview.behavioral_questions || [];
    const scenarioQuestions = interview.scenario_questions || [];
    
    document.getElementById("technical-count").textContent = techQuestions.length;
    document.getElementById("behavioral-count").textContent = behavioralQuestions.length;
    document.getElementById("scenario-count").textContent = scenarioQuestions.length;
    
    document.getElementById("technical-list").innerHTML = techQuestions.length > 0 
        ? techQuestions.map(q => `<li>${q}</li>`).join("")
        : "<li class='empty-state'>No questions available</li>";
        
    document.getElementById("behavioral-list").innerHTML = behavioralQuestions.length > 0 
        ? behavioralQuestions.map(q => `<li>${q}</li>`).join("")
        : "<li class='empty-state'>No questions available</li>";
        
    document.getElementById("scenario-list").innerHTML = scenarioQuestions.length > 0 
        ? scenarioQuestions.map(q => `<li>${q}</li>`).join("")
        : "<li class='empty-state'>No questions available</li>";
    
    // 7. Growth Roadmap
    const roadmap = data.growth_roadmap;
    if (roadmap) {
        const phase1 = roadmap.phases?.phase_1 || {};
        const phase2 = roadmap.phases?.phase_2 || {};
        const phase3 = roadmap.phases?.phase_3 || {};
        const phase4 = roadmap.phases?.phase_4 || {};
        
        document.getElementById("phase1-items").innerHTML = (phase1.skills || []).length > 0
            ? phase1.skills.map(s => `<li>${s}</li>`).join("")
            : "<li>No critical skill gaps detected</li>";
            
        const projectItems = [];
        (phase2.mini_projects || []).forEach(p => projectItems.push(`<li>${p.title}</li>`));
        if (phase2.major_project) projectItems.push(`<li>${phase2.major_project.title}</li>`);
        document.getElementById("phase2-items").innerHTML = projectItems.length > 0
            ? projectItems.join("")
            : "<li>No project suggestions</li>";
            
        document.getElementById("phase3-items").innerHTML = (phase3.certifications || []).length > 0
            ? phase3.certifications.map(c => `<li>${c}</li>`).join("")
            : "<li>No certifications suggested</li>";
    }
    
    // 8. Benchmarks
    const benchmark = data.benchmark || {};
    const percentile = Math.round(Number(benchmark.percentile_rank || 0));
    const topRank = Math.max(0, 100 - percentile);
    
    document.getElementById("bench-your").textContent = `${score}%`;
    document.getElementById("bench-industry").textContent = `${Math.round(Number(benchmark.industry_average_score || 65))}%`;
    document.getElementById("bench-top").textContent = `${Math.round(Number(benchmark.top_candidate_score || 90))}%`;
    document.getElementById("bench-percentile").textContent = `Top ${topRank}%`;
}

function getDefaultFeedback(score) {
    if (score >= 75) return "Excellent performance in this category.";
    if (score >= 50) return "Good performance with room for improvement.";
    return "This area needs significant improvement.";
}
