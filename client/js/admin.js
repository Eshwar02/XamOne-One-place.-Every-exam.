document.addEventListener('DOMContentLoaded', () => {
    // Admin DOM Elements
    const adminForm = document.getElementById('adminForm');
    const API_URL = 'http://localhost:5000/api';

    // Handle Exam Submission
    if (adminForm) {
        adminForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('examName').value,
                authority: document.getElementById('examAuthority').value,
                eligibility: document.getElementById('examEligibility').value,
                registration_start_date: document.getElementById('examStartDate').value,
                registration_last_date: document.getElementById('examLastDate').value,
                fee: document.getElementById('examFee').value,
                requirements: document.getElementById('examRequirements').value,
                reference_books: document.getElementById('examBooks').value,
                preparation_sources: document.getElementById('examSources').value,
                official_link: document.getElementById('examLink').value,
                logo_url: document.getElementById('examLogo').value
            };

            try {
                const response = await fetch(`${API_URL}/exams`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    alert('Exam added successfully!');
                    adminForm.reset();
                    location.reload(); // Refresh to show new exam and switch to home
                } else {
                    const data = await response.json();
                    alert('Error: ' + data.error);
                }
            } catch (error) {
                console.error('Submission failed:', error);
                alert('Failed to connect to server.');
            }
        });
    }
});
