document.addEventListener('DOMContentLoaded', () => {
    const data = JSON.parse(localStorage.getItem('analysisResult'));
    const questionsContainer = document.getElementById('questions-container');
    const loadingState = document.getElementById('loading-state');
    const generateBtn = document.getElementById('generate-btn');

    const generateQuestions = async () => {
        console.log("DEBUG: generateQuestions (Legacy) triggered");
        loadingState.classList.remove('hidden');
        questionsContainer.classList.add('hidden');
        if (generateBtn) generateBtn.disabled = true;

        try {
            const rawData = localStorage.getItem('analysisResult');
            console.log("DEBUG: Raw analysis data from storage:", rawData);

            if (!rawData) {
                throw new Error("No data found in local storage. Please run an audit first.");
            }

            const storedData = JSON.parse(rawData);

            console.log("DEBUG: Attempting to fetch from http://localhost:9000/interview-prep");

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 12000);

            const response = await fetch("http://localhost:9000/interview-prep", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: storedData.extracted_text || "",
                    skills: (storedData.skills_found || []).join(", ") || "",
                    jd: localStorage.getItem('lastJD') || ""
                }),
                signal: controller.signal
            }).catch(err => {
                if (err.name === 'AbortError') throw new Error("Connection Timeout: The AI Engine is taking too long to respond.");
                throw new Error(`Connection Failed: Could not reach the AI Engine at http://localhost:9000. Is it running?`);
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Interview Kernel Failure (Status: ${response.status})`);
            }

            const result = await response.json();
            console.log("DEBUG: Received interview questions:", result);
            displayQuestions(result);

        } catch (error) {
            console.error("CRITICAL ERROR in generateQuestions:", error);
            // alert(`Interview Engineering Failure: ${error.message}. Falling back to standard drills.`);
            displayQuestions({
                behavioral: [
                    "Tell us about a time you solved a complex problem using your core skills.",
                    "How do you handle disagreement within a technical team?",
                    "Tell me about a time you failed. How did you handle the situation?"
                ],
                technical: [
                    "Explain the architecture of your most recent project.",
                    "What are the trade-offs of the technologies you chose?",
                    "How do you ensure code quality and system performance?"
                ]
            });
        } finally {
            loadingState.style.display = 'none';
            questionsContainer.style.display = 'block';
            loadingState.classList.add('hidden');
            questionsContainer.classList.remove('hidden');
            if (generateBtn) generateBtn.disabled = false;
        }
    };

    const toggleAnswer = (e) => {
        const container = e.currentTarget;
        const answer = container.querySelector('.answer-reveal');
        const icon = container.querySelector('.toggle-icon');

        if (answer.classList.contains('hidden')) {
            answer.classList.remove('hidden');
            icon.style.transform = 'rotate(180deg)';
        } else {
            answer.classList.add('hidden');
            icon.style.transform = 'rotate(0deg)';
        }
    };

    const displayQuestions = (questions) => {
        questionsContainer.innerHTML = '';

        const categories = {
            'Technical Proficiency': questions.technical || [],
            'Behavioral Alignment': questions.behavioral || [],
            'System Design & Architecture': questions.system_design || []
        };

        for (const [title, list] of Object.entries(categories)) {
            if (list.length === 0) continue;

            const section = document.createElement('div');
            section.className = 'saas-card';
            section.style.marginBottom = '24px';
            section.innerHTML = `
                <h3 style="font-size: 0.75rem; text-transform: uppercase; font-weight: 900; color: #2563EB; margin-bottom: 20px; border-bottom: 1px solid #F1F5F9; padding-bottom: 12px;">${title}</h3>
                <div class="space-y-4">
                    ${list.map((q, i) => `
                        <div class="question-toggle" style="padding: 16px; background: #F8FAFC; border-radius: 8px; border-left: 4px solid #2563EB; cursor: pointer; transition: 0.2s;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <p style="font-weight: 700; font-size: 14px; color: #1E293B; margin: 0;">Q${i + 1}: ${q}</p>
                                <i class="fas fa-chevron-down toggle-icon" style="color: #64748B; font-size: 10px; transition: 0.3s;"></i>
                            </div>
                            <div class="answer-reveal hidden" style="margin-top: 16px; border-top: 1px dashed #E2E8F0; padding-top: 12px;">
                                <p style="font-size: 11px; color: #64748B; text-transform: uppercase; font-weight: 800; margin-bottom: 8px;">Recommended Strategy</p>
                                <p style="font-size: 13px; color: #475569; line-height: 1.6;">Use the STAR method (Situation, Task, Action, Result) to structure your response. Focus on specific technical contributions and measurable outcomes related to the question context.</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            questionsContainer.appendChild(section);
        }

        // Attach listeners
        document.querySelectorAll('.question-toggle').forEach(el => {
            el.addEventListener('click', toggleAnswer);
            el.addEventListener('mouseenter', () => el.style.background = '#F1F5F9');
            el.addEventListener('mouseleave', () => el.style.background = '#F8FAFC');
        });
    };

    if (generateBtn) {
        generateBtn.addEventListener('click', generateQuestions);
    }

    const secondaryBtn = document.getElementById('generate-btn-secondary');
    if (secondaryBtn) {
        secondaryBtn.addEventListener('click', generateQuestions);
    }
});
