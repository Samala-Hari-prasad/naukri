// ===== JOBS PAGE FUNCTIONALITY =====
let allJobs = [];

document.addEventListener('DOMContentLoaded', function() {
    loadJobs();
});

// Load jobs from API
async function loadJobs() {
    try {
        const response = await fetch('/api/jobs');
        allJobs = await response.json();
        displayJobs(allJobs);
        updateJobCount();
    } catch (error) {
        console.error('Error loading jobs:', error);
        showNotification('Error loading jobs', 'error');
    }
}

// Display jobs in the list
function displayJobs(jobs) {
    const jobsList = document.getElementById('jobsList');
    
    if (!jobs || jobs.length === 0) {
        jobsList.innerHTML = '<p class="text-center" style="padding: 2rem;">No jobs found</p>';
        return;
    }

    jobsList.innerHTML = jobs.map(job => `
        <div class="job-listing">
            <div class="job-listing-info">
                <h3>${job.title}</h3>
                <p class="job-listing-company">${job.company}</p>
                <div class="job-listing-meta">
                    <span>📍 ${job.location}</span>
                    <span style="margin-left: 1rem;">💰 ${job.salary}</span>
                    <span style="margin-left: 1rem;">📊 ${job.applications} applications</span>
                </div>
                <div class="skills-tags" style="margin-top: 0.8rem;">
                    ${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                </div>
            </div>
            <div>
                <button class="btn-primary" onclick="applyForJob(${job.id}, '${job.title}')">Apply Now</button>
            </div>
        </div>
    `).join('');
}

// Update job count
function updateJobCount() {
    const jobCount = document.getElementById('jobCount');
    if (jobCount) {
        jobCount.textContent = `Showing ${allJobs.length} jobs`;
    }
}

// Apply filters
function applyFilters() {
    const title = document.getElementById('searchTitle')?.value?.toLowerCase() || '';
    const location = document.getElementById('searchLocation')?.value?.toLowerCase() || '';
    const experience = document.getElementById('experienceFilter')?.value || '';
    const salary = document.getElementById('salaryFilter')?.value || '';
    
    const workTypes = Array.from(document.querySelectorAll('.work-type-filter:checked'))
        .map(el => el.value);

    let filtered = allJobs.filter(job => {
        let match = true;

        if (title && !job.title.toLowerCase().includes(title)) match = false;
        if (location && !job.location.toLowerCase().includes(location)) match = false;

        return match;
    });

    displayJobs(filtered);
    updateJobCount();
    showNotification(`Found ${filtered.length} jobs`, 'success');
}

// Reset filters
function resetFilters() {
    document.getElementById('searchTitle').value = '';
    document.getElementById('searchLocation').value = '';
    document.getElementById('experienceFilter').value = '';
    document.getElementById('salaryFilter').value = '';
    
    document.querySelectorAll('.work-type-filter').forEach(el => {
        el.checked = false;
    });

    displayJobs(allJobs);
    updateJobCount();
    showNotification('Filters reset', 'success');
}

// Sort jobs
function sortJobs() {
    const sortBy = document.getElementById('sortBy')?.value || 'recent';
    let sorted = [...allJobs];

    switch(sortBy) {
        case 'salary':
            sorted.sort((a, b) => {
                const salaryA = parseInt(b.salary.match(/\d+/)[0]);
                const salaryB = parseInt(a.salary.match(/\d+/)[0]);
                return salaryA - salaryB;
            });
            break;
        case 'match':
            sorted.sort((a, b) => b.applications - a.applications);
            break;
        default:
            // recent - keep original order
            break;
    }

    displayJobs(sorted);
}

// Apply for a job
function applyForJob(jobId, jobTitle) {
    const job = allJobs.find(j => j.id === jobId);
    
    if (!job) return;

    // Save application to localStorage
    let applications = getFromLocalStorage('applications') || [];
    
    const newApplication = {
        jobId: jobId,
        jobTitle: jobTitle,
        company: job.company,
        appliedDate: new Date().toLocaleDateString(),
        status: 'applied'
    };

    // Check if already applied
    if (applications.some(app => app.jobId === jobId)) {
        showNotification('You have already applied for this job', 'error');
        return;
    }

    applications.push(newApplication);
    saveToLocalStorage('applications', applications);

    showNotification(`Applied for ${jobTitle}!`, 'success');
    
    // Update job applications count
    job.applications++;
    displayJobs(allJobs);
}

// Show job details in modal
function showJobDetails(jobId) {
    const job = allJobs.find(j => j.id === jobId);
    if (!job) return;

    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>${job.title}</h2>
        <p style="color: #0066cc; font-size: 1.1rem; font-weight: 600; margin: 1rem 0;">${job.company}</p>
        
        <div style="margin: 1.5rem 0;">
            <p><strong>Location:</strong> ${job.location}</p>
            <p><strong>Salary:</strong> ${job.salary}</p>
            <p><strong>Applications:</strong> ${job.applications}</p>
        </div>

        <div style="margin: 1.5rem 0;">
            <strong>Required Skills:</strong>
            <div class="skills-tags">
                ${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>

        <div style="margin: 2rem 0;">
            <button class="btn-primary" onclick="applyForJob(${job.id}, '${job.title}'); closeJobModal();">Apply Now</button>
            <button class="btn-secondary" onclick="closeJobModal()" style="margin-left: 1rem;">Close</button>
        </div>
    `;

    const modal = document.getElementById('jobModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// Close job modal
function closeJobModal() {
    const modal = document.getElementById('jobModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Search functionality
function searchJobs() {
    applyFilters();
}

// Debounce search
let searchTimeout;
document.addEventListener('keyup', function(e) {
    if (e.target.id === 'searchTitle' || e.target.id === 'searchLocation') {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            applyFilters();
        }, 500);
    }
});
