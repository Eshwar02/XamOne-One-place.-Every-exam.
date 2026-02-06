// API Configuration
const API_URL = '/api';

// DOM Elements
const examGrid = document.getElementById('examGrid');
const examSearch = document.getElementById('examSearch');
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const closeSidebar = document.getElementById('closeSidebar');
const filterChips = document.querySelectorAll('.filter-chip');
const adminLink = document.querySelector('.admin-only');

// State
let exams = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchExams();
    setupEventListeners();
    checkGuestAccess();
    if (adminLink) adminLink.style.display = 'flex'; // Enable for demo
});

// Fetch Exams from API
async function fetchExams() {
    try {
        const response = await fetch(`${API_URL}/exams`);
        exams = await response.json();
        renderExams(exams);
    } catch (error) {
        console.error('Error fetching exams:', error);
        examGrid.innerHTML = `<div class="error">Failed to load exams. Please try again later.</div>`;
    }
}

// Render Exam Cards
function renderExams(examsToRender) {
    if (examsToRender.length === 0) {
        examGrid.innerHTML = `<div class="no-results">No exams found matching your criteria.</div>`;
        return;
    }

    examGrid.innerHTML = examsToRender.map(exam => `
        <div class="exam-card" onclick="showExamDetail(${exam.id})">
            <div class="card-header">
                <span class="exam-badge active-badge">Official</span>
                ${exam.logo_url ? `<img src="${exam.logo_url}" alt="${exam.name}" class="exam-logo" style="height: 30px; object-fit: contain;">` : ''}
            </div>
            <h3>${exam.name}</h3>
            <div class="exam-info">
                <div class="info-item">
                    <span>Eligibility:</span>
                    <span>${exam.eligibility || 'See details'}</span>
                </div>
                <div class="info-item">
                    <span>Fee:</span>
                    <span>${exam.fee || 'Free'}</span>
                </div>
                <div class="info-item">
                    <span>Last Date:</span>
                    <span class="last-date">${exam.registration_last_date ? new Date(exam.registration_last_date).toLocaleDateString() : 'N/A'}</span>
                </div>
            </div>
            <div class="card-footer">
                <button class="btn btn-outline">View Details</button>
            </div>
        </div>
    `).join('');
}

// Show Detailed Exam View
async function showExamDetail(id) {
    try {
        const response = await fetch(`${API_URL}/exams/${id}`);
        const exam = await response.json();

        // Show detail in a modal or replace grid content
        const modal = document.getElementById('examDetailModal');
        const content = document.getElementById('examDetailContent');

        content.innerHTML = `
            <div class="detail-header">
                ${exam.logo_url ? `<img src="${exam.logo_url}" alt="${exam.name}" class="detail-logo">` : ''}
                <div>
                    <h2>${exam.name}</h2>
                    <p class="authority-text">${exam.authority || 'conducting Authority'}</p>
                </div>
            </div>
            <div class="detail-body">
                <div class="detail-grid">
                    <div class="detail-section">
                        <h4><i class="fas fa-user-graduate"></i> Eligibility</h4>
                        <p>${exam.eligibility || 'Details in official notification'}</p>
                    </div>
                    <div class="detail-section">
                        <h4><i class="fas fa-calendar-alt"></i> Important Dates</h4>
                        <ul>
                            <li>Registration Starts: <span>${exam.registration_start_date ? new Date(exam.registration_start_date).toLocaleDateString() : 'TBA'}</span></li>
                            <li>Last Date: <span class="last-date">${exam.registration_last_date ? new Date(exam.registration_last_date).toLocaleDateString() : 'TBA'}</span></li>
                        </ul>
                    </div>
                    <div class="detail-section">
                        <h4><i class="fas fa-money-bill-wave"></i> Application Fee</h4>
                        <p>${exam.fee || 'No fee mentioned'}</p>
                    </div>
                    <div class="detail-section">
                        <h4><i class="fas fa-list-check"></i> Basic Requirements</h4>
                        <p>${exam.requirements || 'Check official portal for full list'}</p>
                    </div>
                </div>
                
                <div class="resource-section">
                    <div class="resource-card">
                        <h5><i class="fas fa-book"></i> Reference Books</h5>
                        <p>${exam.reference_books || 'Coming soon'}</p>
                    </div>
                    <div class="resource-card">
                        <h5><i class="fas fa-lightbulb"></i> Preparation Sources</h5>
                        <p>${exam.preparation_sources || 'Coming soon'}</p>
                    </div>
                </div>

                <div class="official-redirect-card">
                    <div class="redirect-info">
                        <i class="fas fa-shield-alt"></i>
                        <p>You are being redirected to the <strong>Official Website</strong>. We never host forms or ask for payments.</p>
                    </div>
                    <a href="${exam.official_link}" target="_blank" class="btn btn-primary btn-lg">
                        Apply on Official Website <i class="fas fa-external-link-alt"></i>
                    </a>
                </div>
            </div>
        `;

        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error showing details:', error);
    }
}

// Event Listeners
function setupEventListeners() {
    // Search functionality
    examSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = exams.filter(exam =>
            exam.name.toLowerCase().includes(searchTerm) ||
            (exam.authority && exam.authority.toLowerCase().includes(searchTerm))
        );
        renderExams(filtered);
    });

    // Sidebar Toggle
    menuBtn.addEventListener('click', () => {
        sidebar.classList.add('open');
    });

    closeSidebar.addEventListener('click', () => {
        sidebar.classList.remove('open');
    });

    // Sidebar Navigation
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            if (page === 'home' || page === 'admin') {
                showSection(page);
            } else {
                alert(`${page.charAt(0).toUpperCase() + page.slice(1)} section coming soon! This is a demo of the xamone architecture.`);
            }
            sidebar.classList.remove('open');
        });
    });

    // Modal Close
    const detailModal = document.getElementById('examDetailModal');
    detailModal.querySelector('.close-modal').addEventListener('click', () => {
        detailModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === detailModal) detailModal.style.display = 'none';
    });

    // Filter Chips
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });
}

// Guest Access Check
async function checkGuestAccess() {
    try {
        const response = await fetch(`${API_URL}/auth/guest-access`, { method: 'POST' });
        const data = await response.json();

        const statusEl = document.getElementById('userStatus');
        if (data.limited) {
            statusEl.innerHTML = `<span class="badge error-badge">Access Expired</span>`;
            showLoginRequiredModal();
        } else {
            const firstAccess = new Date(data.first_access);
            const now = new Date();
            const daysUsed = (now - firstAccess) / (1000 * 60 * 60 * 24);
            const daysLeft = Math.max(0, Math.ceil(7 - daysUsed));
            statusEl.innerHTML = `<span class="badge guest-badge">Guest: ${daysLeft} days left</span>`;
        }
    } catch (error) {
        console.error('Guest access check failed:', error);
    }
}

function showLoginRequiredModal() {
    const authModal = document.getElementById('authModal');
    authModal.style.display = 'flex';
    // Disable closing if strictly limited
    document.querySelector('.close-modal').style.display = 'none';
}

// Helper to switch main sections
function showSection(sectionId) {
    const home = document.getElementById('homeSection');
    const admin = document.getElementById('adminSection');

    if (sectionId === 'home') {
        home.classList.remove('hidden-section');
        admin.classList.add('hidden-section');
    } else if (sectionId === 'admin') {
        home.classList.add('hidden-section');
        admin.classList.remove('hidden-section');
    }
}
