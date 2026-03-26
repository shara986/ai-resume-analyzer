document.addEventListener('DOMContentLoaded', () => {
    const history = JSON.parse(localStorage.getItem('resumeHistory')) || [
        { id: 1, fileName: 'Candidate_Alpha.pdf', date: '2026-02-18', atsScore: 85, status: 'Highly Eligible' },
        { id: 2, fileName: 'Sharayu_Patil.pdf', date: '2026-02-19', atsScore: 74, status: 'Eligible' },
        { id: 3, fileName: 'JD_Match_Report.pdf', date: '2026-02-17', atsScore: 45, status: 'Not Eligible' }
    ];

    const list = document.getElementById('submission-list');

    history.forEach(sub => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #F1F5F9';

        let statusClass = 'badge-success';
        if (sub.atsScore < 50) statusClass = 'badge-danger';
        else if (sub.atsScore < 75) statusClass = 'badge';

        tr.innerHTML = `
            <td style="padding: 16px 24px; font-weight: 700; color: #1E293B;">
                <i class="fas fa-file-pdf" style="margin-right: 8px; color: #64748B;"></i> ${sub.fileName}
            </td>
            <td style="padding: 16px 24px; color: #64748B; font-size: 13px;">Enterprise Deployment</td>
            <td style="padding: 16px 24px;">
                <div style="font-weight: 900; color: #2563EB;">${sub.atsScore}%</div>
            </td>
            <td style="padding: 16px 24px;">
                <span class="badge ${statusClass}" style="${sub.atsScore >= 50 && sub.atsScore < 75 ? 'background: #FEF3C7; color: #92400E;' : ''}">
                    ${sub.status || (sub.atsScore > 70 ? 'Eligible' : 'Check Gap')}
                </span>
            </td>
            <td style="padding: 16px 24px; color: #94A3B8; font-size: 12px;">${sub.date}</td>
        `;
        list.appendChild(tr);
    });
});
