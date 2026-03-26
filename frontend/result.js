/**
 * ResumeIntel - AI Career Intelligence Report
 * Result Page JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    // Get analysis data from localStorage
    const data = JSON.parse(localStorage.getItem('analysisResult'));

    if (!data) {
        window.location.href = 'index.html';
        return;
    }

    // Initialize all components
    initScoreCircle(data);
    initEligibilityBadge(data);
    initExecutiveMeta(data);
    initScoreBreakdown(data);
    initAIInsights(data);
    initRoadmap(data);
    initBenchmarks(data);
    initExport();
    
    // Initialize radar chart
    initRadarChart(data);
});

/**
 * Initialize Score Circle with animation
 */
function initScoreCircle(data) {
    const score = data.ATS_score || data.ats_score || 0;
    const scoreProgress = document.getElementById('score-progress');
    const scoreValue = document.getElementById('ats-score');
    
    // Set score color based on value
    let scoreClass = 'good';
    if (score >= 80) scoreClass = 'excellent';
    else if (score < 50) scoreClass = 'needs-work';
    
    scoreProgress.classList.add(scoreClass);
    
    // Animate score
    let currentScore = 0;
    const animateScore = () => {
        if (currentScore <= score) {
            scoreValue.textContent = currentScore;
            // Calculate stroke offset (circumference = 2 * PI * r = 2 * 3.14159 * 45 ≈ 283)
            const offset = 283 - (currentScore / 100) * 283;
            scoreProgress.style.strokeDashoffset = offset;
            currentScore++;
            requestAnimationFrame(animateScore);
        }
    };
    
    // Start animation after a short delay
    setTimeout(animateScore, 300);
}

/**
 * Initialize Eligibility Badge
 */
function initEligibilityBadge(data) {
    const badge = document.getElementById('eligibility-badge');
    const status = data.eligibility?.status || data.eligibility_status || 'Unknown';
    
    let badgeClass = '';
    let badgeText = '';
    
    if (status.includes('Highly') || status === 'Eligible') {
        badgeClass = 'highly-eligible';
        badgeText = 'Highly Eligible';
    } else if (status.includes('Partial') || status.includes('Moderate')) {
        badgeClass = 'eligible';
        badgeText = 'Eligible';
    } else {
        badgeClass = 'not-eligible';
        badgeText = 'Needs Improvement';
    }
    
    badge.className = `eligibility-badge ${badgeClass}`;
    badge.querySelector('.badge-text').textContent = badgeText;
    
    // Update AI summary text
    updateAISummary(data, status);
}

/**
 * Update AI Summary section
 */
function updateAISummary(data, status) {
    const summaryText = document.getElementById('ai-summary').querySelector('.summary-text');
    const score = data.ATS_score || data.ats_score || 0;
    
    let summary = '';
    
    if (score >= 80) {
        summary = `Your resume demonstrates excellent alignment with the target role requirements. You possess most of the critical skills and experience needed. Strong recommendation for interview consideration.`;
    } else if (score >= 60) {
        summary = `Your resume shows moderate experience alignment but lacks some critical technical skills required for this role. Skill enhancement is recommended before reapplying.`;
    } else {
        summary = `Your resume requires significant improvements to match the target role. Focus on developing core technical skills and gaining relevant experience.`;
    }
    
    if (data.eligibility?.explanation) {
        summary = data.eligibility.explanation;
    }
    
    summaryText.textContent = summary;
}

/**
 * Initialize Executive Meta Information
 */
function initExecutiveMeta(data) {
    // Target Role
    const targetRole = data.growth_roadmap?.target_role || 
                      data.job_recommendations?.[0]?.role || 
                      data.job_title || 
                      'Professional Profile';
    document.getElementById('target-role').textContent = targetRole;
    
    // Analysis Date
    const analysisDate = data.created_at || data.analysis_date || new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('analysis-date').textContent = analysisDate;
}

/**
 * Initialize Score Breakdown Cards
 */
function initScoreBreakdown(data) {
    const breakdown = data.score_breakdown || data.breakdown || {};
    
    // Score metrics to display
    const metrics = [
        { 
            id: 'skill-match', 
            value: data.skill_match_score || breakdown.skill_match_score || breakdown.skills || 0,
            feedback: getSkillMatchFeedback(data.skill_match_score || breakdown.skill_match_score || 0)
        },
        { 
            id: 'experience', 
            value: data.experience_score || breakdown.experience_score || 0,
            feedback: getExperienceFeedback(data.experience_score || breakdown.experience_score || 0)
        },
        { 
            id: 'project', 
            value: breakdown.project_score || 0,
            feedback: getProjectFeedback(breakdown.project_score || 0)
        },
        { 
            id: 'education', 
            value: data.education_score || breakdown.education_score || 0,
            feedback: getEducationFeedback(data.education_score || breakdown.education_score || 0)
        },
        { 
            id: 'quality', 
            value: breakdown.resume_quality_score || 0,
            feedback: getQualityFeedback(breakdown.resume_quality_score || 0)
        }
    ];
    
    // Update each metric card
    metrics.forEach(metric => {
        const valueEl = document.getElementById(`${metric.id}-score`);
        const fillEl = document.getElementById(`${metric.id}-fill`);
        const feedbackEl = document.getElementById(`${metric.id}-feedback`);
        const statusEl = document.getElementById(`${metric.id}-status`);
        
        if (valueEl) valueEl.textContent = `${Math.round(metric.value)}%`;
        
        if (fillEl) {
            setTimeout(() => {
                fillEl.style.width = `${metric.value}%`;
            }, 500 + Math.random() * 300);
        }
        
        if (feedbackEl) feedbackEl.textContent = metric.feedback.text;
        
        if (statusEl) {
            statusEl.textContent = metric.feedback.status;
            statusEl.className = `metric-status ${metric.feedback.statusClass}`;
        }
    });
}

/**
 * Feedback generators for each metric
 */
function getSkillMatchFeedback(score) {
    if (score >= 75) {
        return { text: 'Excellent skill alignment with job requirements.', status: 'Strong', statusClass: 'strong' };
    } else if (score >= 50) {
        return { text: 'Good skills but missing some key requirements.', status: 'Moderate', statusClass: 'moderate' };
    }
    return { text: 'Significant skill gaps need to be addressed.', status: 'Needs Improvement', statusClass: 'needs-improvement' };
}

function getExperienceFeedback(score) {
    if (score >= 75) {
        return { text: 'Strong relevant work experience for this role.', status: 'Strong', statusClass: 'strong' };
    } else if (score >= 50) {
        return { text: 'Adequate experience but could be strengthened.', status: 'Moderate', statusClass: 'moderate' };
    }
    return { text: 'Limited experience for this position.', status: 'Needs Improvement', statusClass: 'needs-improvement' };
}

function getProjectFeedback(score) {
    if (score >= 75) {
        return { text: 'Impressive project portfolio demonstrating skills.', status: 'Strong', statusClass: 'strong' };
    } else if (score >= 50) {
        return { text: 'Good projects but more would strengthen your profile.', status: 'Moderate', statusClass: 'moderate' };
    }
    return { text: 'More project experience recommended.', status: 'Needs Improvement', statusClass: 'needs-improvement' };
}

function getEducationFeedback(score) {
    if (score >= 75) {
        return { text: 'Strong educational background for this field.', status: 'Strong', statusClass: 'strong' };
    } else if (score >= 50) {
        return { text: 'Relevant education with room for advanced certs.', status: 'Moderate', statusClass: 'moderate' };
    }
    return { text: 'Consider additional education or certifications.', status: 'Needs Improvement', statusClass: 'needs-improvement' };
}

function getQualityFeedback(score) {
    if (score >= 75) {
        return { text: 'Professional resume format and structure.', status: 'Strong', statusClass: 'strong' };
    } else if (score >= 50) {
        return { text: 'Good quality with some improvements possible.', status: 'Moderate', statusClass: 'moderate' };
    }
    return { text: 'Resume format needs significant improvements.', status: 'Needs Improvement', statusClass: 'needs-improvement' };
}

/**
 * Initialize AI Insights Section
 */
function initAIInsights(data) {
    // Strengths
    const strengthsList = document.getElementById('strengths-list');
    const strengths = data.skills_found || [];
    
    if (strengths.length > 0) {
        strengthsList.innerHTML = strengths.slice(0, 5).map(skill => 
            `<li>${skill}</li>`
        ).join('');
    }
    
    // Weaknesses
    const weaknessesList = document.getElementById('weaknesses-list');
    const weaknesses = data.weaknesses || [];
    
    if (weaknesses.length > 0) {
        weaknessesList.innerHTML = weaknesses.map(weak => 
            `<li>${weak}</li>`
        ).join('');
    } else {
        // Generate based on missing skills
        const missing = data.skill_gap || data.missing_skills || [];
        if (missing.length > 0) {
            weaknessesList.innerHTML = missing.slice(0, 4).map(skill => 
                `<li>Missing ${skill} skill</li>`
            ).join('');
        }
    }
    
    // Missing Skills Tags
    const missingTags = document.getElementById('missing-skills-tags');
    const missingSkills = data.skill_gap || data.missing_skills || [];
    
    if (missingSkills.length > 0) {
        missingTags.innerHTML = missingSkills.slice(0, 6).map(skill => 
            `<span class="skill-tag">${skill}</span>`
        ).join('');
    }
    
    // Suggestions
    const suggestionsList = document.getElementById('suggestions-list');
    const suggestions = data.ats_suggestions || data.ai_suggestions || [];
    
    if (suggestions.length > 0) {
        suggestionsList.innerHTML = suggestions.slice(0, 5).map(suggestion => 
            `<li>${typeof suggestion === 'string' ? suggestion : suggestion.suggested || suggestion}</li>`
        ).join('');
    } else {
        // Default suggestions based on score
        const score = data.ATS_score || data.ats_score || 0;
        const defaultSuggestions = [];
        
        if (score < 80) {
            defaultSuggestions.push('Add more relevant keywords from job description');
        }
        if (score < 70) {
            defaultSuggestions.push('Quantify achievements with specific metrics');
        }
        defaultSuggestions.push('Ensure consistent formatting throughout');
        
        suggestionsList.innerHTML = defaultSuggestions.map(s => `<li>${s}</li>`).join('');
    }
}

/**
 * Initialize Roadmap Section
 */
function initRoadmap(data) {
    const roadmap = data.growth_roadmap;
    const phasesContainer = document.getElementById('roadmap-phases');
    
    if (!roadmap) {
        // Use default roadmap
        return;
    }
    
    // Update phase content based on roadmap data
    const phases = [
        { 
            title: 'Skills to Learn', 
            items: roadmap.phase_1?.skills || ['Machine Learning', 'Data Analysis'],
            duration: '4-6 weeks'
        },
        { 
            title: 'Practical Projects', 
            items: roadmap.phase_2?.projects || ['Build Portfolio Project', 'Case Studies'],
            duration: '6-8 weeks'
        },
        { 
            title: 'Certifications', 
            items: roadmap.phase_3?.certifications || ['Cloud Certification', 'Industry Credential'],
            duration: '4-6 weeks'
        },
        { 
            title: 'Job Ready', 
            items: ['Update Resume', 'Apply to Positions'],
            duration: '2-4 weeks'
        }
    ];
    
    // Update DOM elements
    const phaseElements = phasesContainer.querySelectorAll('.roadmap-phase');
    phases.forEach((phase, index) => {
        if (phaseElements[index]) {
            const content = phaseElements[index].querySelector('.phase-content');
            content.querySelector('h4').textContent = `Phase ${index + 1}: ${phase.title}`;
            content.querySelector('.phase-duration').innerHTML = 
                `<i class="fas fa-clock"></i> ${phase.duration}`;
            
            const itemsList = content.querySelector('.phase-items');
            itemsList.innerHTML = phase.items.map(item => `<li>${item}</li>`).join('');
        }
    });
}

/**
 * Initialize Benchmark Section
 */
function initBenchmarks(data) {
    const benchmark = data.benchmark || {};
    const score = data.ATS_score || data.ats_score || 0;
    
    document.getElementById('bench-your').textContent = `${Math.round(score)}%`;
    document.getElementById('bench-industry').textContent = `${Math.round(benchmark.industry_average_score || 65)}%`;
    document.getElementById('bench-top').textContent = `${Math.round(benchmark.top_candidate_score || 90)}%`;
    
    const percentile = benchmark.percentile_rank || 0;
    const topRank = Math.max(0, 100 - percentile);
    document.getElementById('bench-percentile').textContent = `Top ${topRank}%`;
}

/**
 * Initialize Radar Chart
 */
function initRadarChart(data) {
    const breakdown = data.score_breakdown || data.breakdown || {};
    
    const ctx = document.createElement('canvas');
    const chartContainer = document.querySelector('.insights-grid');
    
    // Create a chart container if needed
    let radarContainer = document.getElementById('radar-container');
    if (!radarContainer) {
        radarContainer = document.createElement('div');
        radarContainer.id = 'radar-container';
        radarContainer.className = 'insight-card';
        radarContainer.style.gridColumn = '1 / -1';
        radarContainer.style.marginTop = '20px';
        radarContainer.innerHTML = `
            <div class="insight-header">
                <span class="insight-icon" style="background: #dbeafe; color: #1d4ed8;">
                    <i class="fas fa-chart-pie"></i>
                </span>
                <h3>Performance Radar</h3>
            </div>
            <div style="height: 300px; display: flex; align-items: center; justify-content: center;">
                <canvas id="radarChart"></canvas>
            </div>
        `;
        chartContainer.appendChild(radarContainer);
    }
    
    const radarCtx = document.getElementById('radarChart').getContext('2d');
    
    new Chart(radarCtx, {
        type: 'radar',
        data: {
            labels: ['Skills', 'Experience', 'Projects', 'Education', 'Quality'],
            datasets: [{
                label: 'Your Score',
                data: [
                    data.skill_match_score || breakdown.skill_match_score || 0,
                    data.experience_score || breakdown.experience_score || 0,
                    breakdown.project_score || 0,
                    data.education_score || breakdown.education_score || 0,
                    breakdown.resume_quality_score || 0
                ],
                backgroundColor: 'rgba(37, 99, 235, 0.15)',
                borderColor: '#2563eb',
                borderWidth: 2,
                pointBackgroundColor: '#2563eb',
                pointBorderColor: '#fff',
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        font: { size: 10 }
                    },
                    grid: {
                        color: '#e2e8f0'
                    },
                    pointLabels: {
                        font: { size: 12, weight: '600' },
                        color: '#475569'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

/**
 * Initialize Export functionality
 */
function initExport() {
    document.getElementById('export-btn').addEventListener('click', () => {
        window.print();
    });
}
