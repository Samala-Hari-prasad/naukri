// ===== APPLICATIONS PAGE FUNCTIONALITY =====
let allApplications = [];
let filteredApplications = [];

document.addEventListener('DOMContentLoaded', function() {
    loadApplications();
});

function loadApplications() {
    // Load applications from localStorage
    allApplications = getFromLocalStorage('applications') || [
        {
            jobId: 1,
            company: 'TechCorp Inc',
            jobTitle: 'Senior Python Developer',
            appliedDate: '2 days ago',
            status: 'applied',
            lastUpdate: 'Application received'
        },
        {
            jobId: 2,
            company: 'WebInnovate',
            jobTitle: 'Frontend Developer',
            appliedDate: '5 days ago',
            status: 'interview',
            lastUpdate: 'Interview scheduled for Feb 12'
        },
        {
            jobId: 3,
            company: 'StartupX',
            jobTitle: 'Full Stack Engineer',
            appliedDate: '1 week ago',
            status: 'shortlisted',
            lastUpdate: 'Moved to next round'
        },
        {
            jobId: 4,
            company: 'CloudSys',
            jobTitle: 'DevOps Engineer',
            appliedDate: '10 days ago',
            status: 'applied',
            lastUpdate: 'Under review'
        },
        {
            jobId: 5,
            company: 'DataAI Inc',
            jobTitle: 'Data Scientist',
            appliedDate: '2 weeks ago',
            status: 'rejected',
            lastUpdate: 'Rejected'
        }
    ];

    filteredApplications = allApplications;
    displayApplications(allApplications);
}

function displayApplications(applications) {
    const tbody = document.getElementById('applicationsBody');
    
    if (!applications || applications.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center" style="padding: 2rem;">
                    No applications found
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = applications.map((app, index) => `
        <tr>
            <td><strong>${app.company}</strong></td>
            <td>${app.jobTitle}</td>
            <td>${app.appliedDate}</td>
            <td>
                <span class="status-badge status-${app.status}">
                    ${capitalize(app.status)}
                </span>
            </td>
            <td>${app.lastUpdate}</td>
            <td>
                <button class="btn-secondary" onclick="showApplicationDetails(${index})" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">
                    View
                </button>
            </td>
        </tr>
    `).join('');
}

function filterByStatus(status) {
    // Update active tab button
    document.querySelectorAll('.app-tabs .tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Filter applications
    if (status === 'all') {
        filteredApplications = allApplications;
    } else {
        filteredApplications = allApplications.filter(app => app.status === status);
    }

    displayApplications(filteredApplications);
}

function filterApplications() {
    const status = document.getElementById('statusFilter')?.value || '';
    const dateFilter = document.getElementById('dateFilter')?.value || '';
    const company = document.getElementById('companyFilter')?.value?.toLowerCase() || '';

    let filtered = allApplications;

    // Filter by status
    if (status) {
        filtered = filtered.filter(app => app.status === status);
    }

    // Filter by company
    if (company) {
        filtered = filtered.filter(app => app.company.toLowerCase().includes(company));
    }

    // Filter by date (placeholder - would need actual date comparison)
    if (dateFilter) {
        // This is a simplified version
        console.log('Date filter:', dateFilter);
    }

    filteredApplications = filtered;
    displayApplications(filtered);
}

function showApplicationDetails(index) {
    const app = filteredApplications[index];
    
    const statusColors = {
        'applied': '#1e88e5',
        'shortlisted': '#7b1fa2',
        'interview': '#388e3c',
        'rejected': '#c62828'
    };

    const modalBody = document.getElementById('appModalBody');
    modalBody.innerHTML = `
        <div style="margin-bottom: 2rem;">
            <h2>${app.jobTitle}</h2>
            <p style="color: #0066cc; font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0;">
                ${app.company}
            </p>
            <span class="status-badge status-${app.status}" style="margin-top: 0.5rem;">
                ${capitalize(app.status)}
            </span>
        </div>

        <div style="background: #f5f8fc; padding: 1.5rem; border-radius: 8px; margin: 1.5rem 0;">
            <h3 style="margin-top: 0;">Application Timeline</h3>
            <p><strong>Applied Date:</strong> ${app.appliedDate}</p>
            <p><strong>Current Status:</strong> ${capitalize(app.status)}</p>
            <p><strong>Last Update:</strong> ${app.lastUpdate}</p>
        </div>

        <div style="margin: 2rem 0;">
            ${app.status === 'interview' ? `
                <p style="color: #388e3c; font-weight: 600; background: #e8f5e9; padding: 1rem; border-radius: 8px;">
                    ✅ You have an interview scheduled! Good luck!
                </p>
            ` : app.status === 'shortlisted' ? `
                <p style="color: #7b1fa2; font-weight: 600; background: #f3e5f5; padding: 1rem; border-radius: 8px;">
                    ⭐ Congratulations! You've been shortlisted!
                </p>
            ` : app.status === 'rejected' ? `
                <p style="color: #c62828; font-weight: 600; background: #ffebee; padding: 1rem; border-radius: 8px;">
                    ❌ Unfortunately, your application was not selected this time.
                </p>
            ` : `
                <p style="color: #1976d2; font-weight: 600; background: #e3f2fd; padding: 1rem; border-radius: 8px;">
                    ⏳ Your application is under review. Check back soon!
                </p>
            `}
        </div>

        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
            ${app.status === 'applied' || app.status === 'shortlisted' ? `
                <button class="btn-primary" onclick="withdrawApplication(${allApplications.indexOf(app)});">
                    Withdraw Application
                </button>
            ` : ''}
            <button class="btn-secondary" onclick="closeAppModal()">Close</button>
        </div>
    `;

    const modal = document.getElementById('appDetailsModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeAppModal() {
    const modal = document.getElementById('appDetailsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function withdrawApplication(index) {
    const app = allApplications[index];
    
    if (confirm(`Are you sure you want to withdraw your application for ${app.jobTitle}?`)) {
        allApplications.splice(index, 1);
        saveToLocalStorage('applications', allApplications);
        closeAppModal();
        loadApplications();
        showNotification('Application withdrawn', 'success');
    }
}

function exportApplications() {
    // Create CSV content
    let csv = 'Company,Position,Applied Date,Status,Last Update\n';
    
    allApplications.forEach(app => {
        csv += `"${app.company}","${app.jobTitle}","${app.appliedDate}","${app.status}","${app.lastUpdate}"\n`;
    });

    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'applications.csv';
    link.click();

    showNotification('Applications exported successfully!', 'success');
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Real-time search
document.addEventListener('keyup', function(e) {
    if (e.target.id === 'companyFilter') {
        filterApplications();
    }
});
