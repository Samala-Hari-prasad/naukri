// ===== PROFILE PAGE FUNCTIONALITY =====

document.addEventListener('DOMContentLoaded', function() {
    initializeProfile();
});

function initializeProfile() {
    // Load saved profile data if exists
    const savedProfile = getFromLocalStorage('userProfile');
    if (savedProfile) {
        updateProfileDisplay(savedProfile);
    }
}

function updateProfileDisplay(profile) {
    // Update profile info
    if (profile.fullName) {
        document.querySelector('.profile-info h1').textContent = profile.fullName;
    }
    if (profile.title) {
        document.querySelector('.profile-info p:nth-of-type(2)').textContent = profile.title;
    }
    if (profile.location) {
        document.querySelector('.profile-location').textContent = '🌐 ' + profile.location;
    }
}

function switchTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });

    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
        event.target.classList.add('active');
    }
}

function editProfile() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const editForm = document.querySelector('.edit-form');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const inputs = this.querySelectorAll('.form-input');
            const profile = {
                fullName: inputs[0].value,
                title: inputs[1].value,
                location: inputs[2].value,
                bio: inputs[3].value
            };

            saveToLocalStorage('userProfile', profile);
            updateProfileDisplay(profile);
            closeEditModal();
            showNotification('Profile updated successfully!', 'success');
        });
    }
});

// Skill bar animation
document.addEventListener('DOMContentLoaded', function() {
    const skillProgress = document.querySelectorAll('.skill-progress');
    
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fillSkill 1s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    skillProgress.forEach(element => {
        observer.observe(element);
    });
});

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes fillSkill {
        from {
            width: 0 !important;
        }
        to {
            width: var(--width) !important;
        }
    }
`;
document.head.appendChild(style);

// Print profile
function printProfile() {
    window.print();
}

// Download profile as PDF (placeholder)
function downloadProfile() {
    showNotification('Profile export feature coming soon!', 'success');
}
