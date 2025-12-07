// Authentication
const ADMIN_PASSWORD = 'admin123'; // Change this to your desired password
const isAuthenticated = () => localStorage.getItem('isAuthenticated') === 'true';

// Default profile image URL - Change this to your hosted image URL
// You can upload your image to a service like Imgur, GitHub, or your own hosting
const DEFAULT_PROFILE_IMAGE = 'https://via.placeholder.com/300x300/1a1a1a/ffffff?text=Your+Photo';

// Navigation toggle for mobile
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            navMenu.classList.remove('active');
        }
    });
});

// Login Modal
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginNavItem = document.getElementById('loginNavItem');
const logoutNavItem = document.getElementById('logoutNavItem');
const loginModalClose = document.getElementById('loginModalClose');
const loginError = document.getElementById('loginError');

// Open login modal
loginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
});

// Close login modal
loginModalClose.addEventListener('click', () => {
    loginModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    loginForm.reset();
    loginError.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        loginForm.reset();
        loginError.style.display = 'none';
    }
});

// Handle login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const password = document.getElementById('loginPassword').value;
    
    if (password === ADMIN_PASSWORD) {
        localStorage.setItem('isAuthenticated', 'true');
        updateAuthUI();
        loginModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        loginForm.reset();
        loginError.style.display = 'none';
    } else {
        loginError.textContent = 'Incorrect password. Please try again.';
        loginError.style.display = 'block';
    }
});

// Handle logout
logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to logout?')) {
        localStorage.setItem('isAuthenticated', 'false');
        updateAuthUI();
    }
});

// Update UI based on authentication state
function updateAuthUI() {
    const authenticated = isAuthenticated();
    
    if (authenticated) {
        loginNavItem.style.display = 'none';
        logoutNavItem.style.display = 'block';
        document.getElementById('addProjectBtn').style.display = 'block';
        document.getElementById('imageUploadLabel').style.display = 'flex';
        document.getElementById('imageSettingsBtn').style.display = 'block';
    } else {
        loginNavItem.style.display = 'block';
        logoutNavItem.style.display = 'none';
        document.getElementById('addProjectBtn').style.display = 'none';
        document.getElementById('imageUploadLabel').style.display = 'none';
        document.getElementById('imageSettingsBtn').style.display = 'none';
    }
    
    renderProjects();
}

// Profile Image Management
const imageUpload = document.getElementById('imageUpload');
const profileImage = document.getElementById('profileImage');
const imageSettingsBtn = document.getElementById('imageSettingsBtn');
const profileImageModal = document.getElementById('profileImageModal');
const profileImageForm = document.getElementById('profileImageForm');
const profileImageModalClose = document.getElementById('profileImageModalClose');
const cancelProfileImageBtn = document.getElementById('cancelProfileImageBtn');

// Open profile image settings modal
imageSettingsBtn.addEventListener('click', () => {
    if (!isAuthenticated()) return;
    profileImageModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    // Pre-fill current image URL if it's a URL (not base64)
    const currentImage = localStorage.getItem('profileImage');
    if (currentImage && !currentImage.startsWith('data:')) {
        document.getElementById('profileImageUrl').value = currentImage;
    }
});

// Close profile image modal
profileImageModalClose.addEventListener('click', () => {
    profileImageModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    profileImageForm.reset();
});

cancelProfileImageBtn.addEventListener('click', () => {
    profileImageModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    profileImageForm.reset();
});

window.addEventListener('click', (e) => {
    if (e.target === profileImageModal) {
        profileImageModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        profileImageForm.reset();
    }
});

// Handle profile image form submission
profileImageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const imageUrl = document.getElementById('profileImageUrl').value.trim();
    const imageFile = document.getElementById('profileImageFile').files[0];
    
    if (imageUrl) {
        // Set image from URL
        profileImage.src = imageUrl;
        localStorage.setItem('profileImage', imageUrl);
        profileImageModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        profileImageForm.reset();
    } else if (imageFile) {
        // Upload image file
        const reader = new FileReader();
        reader.onload = (event) => {
            profileImage.src = event.target.result;
            localStorage.setItem('profileImage', event.target.result);
            profileImageModal.style.display = 'none';
            document.body.style.overflow = 'auto';
            profileImageForm.reset();
        };
        reader.readAsDataURL(imageFile);
    } else {
        alert('Please provide either an image URL or upload an image file.');
    }
});

// Legacy upload handler (keeping for backward compatibility)
imageUpload.addEventListener('change', (e) => {
    if (!isAuthenticated()) return;
    
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            profileImage.src = event.target.result;
            localStorage.setItem('profileImage', event.target.result);
        };
        reader.readAsDataURL(file);
    }
});

// Load saved profile image
function loadProfileImage() {
    const savedImage = localStorage.getItem('profileImage');
    if (savedImage) {
        profileImage.src = savedImage;
        // Handle image load error
        profileImage.onerror = () => {
            profileImage.src = DEFAULT_PROFILE_IMAGE;
        };
    } else {
        // Use default image if no saved image
        profileImage.src = DEFAULT_PROFILE_IMAGE;
    }
}

// Initialize profile image on page load
loadProfileImage();

// Project Management
let projects = JSON.parse(localStorage.getItem('projects')) || [];

const projectModal = document.getElementById('projectModal');
const addProjectBtn = document.getElementById('addProjectBtn');
const projectForm = document.getElementById('projectForm');
const projectsContainer = document.getElementById('projectsContainer');
const modalClose = document.querySelector('.modal-close');
const cancelBtn = document.getElementById('cancelBtn');

// Open modal for adding new project
addProjectBtn.addEventListener('click', () => {
    if (!isAuthenticated()) {
        loginModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        return;
    }
    openProjectModal();
});

// Open project modal (for add or edit)
function openProjectModal(projectId = null) {
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');
    const editProjectId = document.getElementById('editProjectId');
    
    if (projectId) {
        // Edit mode
        const project = projects.find(p => p.id === projectId);
        if (project) {
            modalTitle.textContent = 'Edit Project';
            submitBtn.textContent = 'Update Project';
            editProjectId.value = projectId;
            document.getElementById('projectTitle').value = project.title;
            document.getElementById('projectDescription').value = project.description;
            document.getElementById('projectGithub').value = project.github || '';
        }
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Project';
        submitBtn.textContent = 'Add Project';
        editProjectId.value = '';
        document.getElementById('projectTitle').value = '';
        document.getElementById('projectDescription').value = '';
        document.getElementById('projectGithub').value = '';
    }
    
    projectModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeProjectModal() {
    projectModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    projectForm.reset();
    document.getElementById('editProjectId').value = '';
}

modalClose.addEventListener('click', () => {
    closeProjectModal();
});

cancelBtn.addEventListener('click', () => {
    closeProjectModal();
});

window.addEventListener('click', (e) => {
    if (e.target === projectModal) {
        closeProjectModal();
    }
});

// Handle form submission
projectForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
        alert('Please login to add/edit projects.');
        projectModal.style.display = 'none';
        loginModal.style.display = 'block';
        return;
    }
    
    const title = document.getElementById('projectTitle').value;
    const description = document.getElementById('projectDescription').value;
    const github = document.getElementById('projectGithub').value;
    const editProjectId = document.getElementById('editProjectId').value;
    
    if (editProjectId) {
        // Edit existing project
        const projectIndex = projects.findIndex(p => p.id === parseInt(editProjectId));
        if (projectIndex !== -1) {
            projects[projectIndex].title = title;
            projects[projectIndex].description = description;
            projects[projectIndex].github = github || null;
            saveProjects();
            renderProjects();
            closeProjectModal();
        }
    } else {
        // Add new project
        const project = {
            id: Date.now(),
            title,
            description,
            github: github || null
        };
        
        projects.push(project);
        saveProjects();
        renderProjects();
        closeProjectModal();
    }
});

// Save projects to localStorage
function saveProjects() {
    localStorage.setItem('projects', JSON.stringify(projects));
}

// Render projects
function renderProjects() {
    projectsContainer.innerHTML = '';
    
    if (projects.length === 0) {
        projectsContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-secondary);">
                <p style="font-size: 1.2rem; margin-bottom: 1rem;">No projects yet</p>
                ${isAuthenticated() ? '<p>Click the "Add Project" button to get started!</p>' : ''}
            </div>
        `;
        return;
    }
    
    projects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        projectCard.innerHTML = `
            ${isAuthenticated() ? `
                <div class="project-actions">
                    <button class="edit-btn" onclick="editProject(${project.id})" title="Edit project">✏️</button>
                    <button class="delete-btn" onclick="deleteProject(${project.id})" title="Delete project">×</button>
                </div>
            ` : ''}
            <h3 class="project-title">${project.title}</h3>
            <p class="project-description">${project.description}</p>
            ${project.github ? `
                <div class="project-links">
                    <a href="${project.github}" target="_blank" rel="noopener noreferrer" class="github-link">
                        <span class="github-icon">💻</span>
                        <span>View on GitHub</span>
                    </a>
                </div>
            ` : ''}
        `;
        projectsContainer.appendChild(projectCard);
    });
}

// Edit project
function editProject(id) {
    if (!isAuthenticated()) {
        alert('Please login to edit projects.');
        loginModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        return;
    }
    openProjectModal(id);
}

// Delete project
function deleteProject(id) {
    if (!isAuthenticated()) {
        alert('Please login to delete projects.');
        return;
    }
    
    if (confirm('Are you sure you want to delete this project?')) {
        projects = projects.filter(p => p.id !== id);
        saveProjects();
        renderProjects();
    }
}

// Initialize
updateAuthUI();
renderProjects();

// Navbar background on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        navbar.style.background = 'rgba(10, 10, 10, 0.95)';
    }
});

// Animate on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.project-card, .about-content, .contact-content').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

