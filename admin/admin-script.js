/**
 * Portfolio CMS Admin Script
 * Copyright (c) 2025 Vincent Anari Nyambasora
 * All rights reserved.
 * 
 * This code is proprietary and confidential.
 * Unauthorized copying, modification, distribution, or use
 * of this software, via any medium, is strictly prohibited.
 */

// API Configuration
const API_BASE = '../cms';
let currentSection = 'profile';
let contentData = {};
let inactivityTimer = null;
let inactivityTimeout = 5 * 60 * 1000; // 5 minutes in milliseconds

// Check authentication on load
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setupEventListeners();
    setupInactivityMonitor();
});

// Check if user is authenticated
async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/auth.php?action=check`);
        const data = await response.json();
        
        if (data.authenticated) {
            showDashboard();
            loadContent();
        } else {
            showLogin();
        }
    } catch (error) {
        console.error('Auth check error:', error);
        showLogin();
    }
}

// Show login page
function showLogin() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

// Show dashboard
function showDashboard() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    startInactivityTimer();
}

// Setup inactivity monitor
function setupInactivityMonitor() {
    // Events that indicate user activity
    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    activityEvents.forEach(event => {
        document.addEventListener(event, resetInactivityTimer);
    });
}

// Start inactivity timer
function startInactivityTimer() {
    resetInactivityTimer();
}

// Reset inactivity timer
function resetInactivityTimer() {
    // Clear existing timer
    if (inactivityTimer) {
        clearTimeout(inactivityTimer);
    }
    
    // Set new timer - only if user is logged in
    const isDashboardVisible = document.getElementById('adminDashboard').style.display === 'flex';
    if (isDashboardVisible) {
        inactivityTimer = setTimeout(() => {
            autoLogout();
        }, inactivityTimeout);
    }
}

// Auto logout due to inactivity
async function autoLogout() {
    showToast('Session expired due to inactivity', 'warning');
    setTimeout(() => {
        handleLogout();
    }, 1500);
}

// Setup event listeners
function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            if (section) {
                switchSection(section);
            }
        });
    });
    
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', handleProfileSubmit);
    
    // Settings form
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSubmit);
    
    // Avatar file input
    document.getElementById('avatarFileInput').addEventListener('change', handleAvatarUpload);
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    try {
        const response = await fetch(`${API_BASE}/auth.php?action=login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showDashboard();
            loadContent();
        } else {
            errorDiv.textContent = data.error || 'Login failed';
            errorDiv.classList.add('show');
        }
    } catch (error) {
        errorDiv.textContent = 'Network error. Please try again.';
        errorDiv.classList.add('show');
    }
}

// Handle logout
async function handleLogout() {
    // Clear inactivity timer
    if (inactivityTimer) {
        clearTimeout(inactivityTimer);
        inactivityTimer = null;
    }
    
    try {
        await fetch(`${API_BASE}/auth.php?action=logout`, {
            method: 'POST'
        });
        showLogin();
        document.getElementById('loginForm').reset();
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// Load all content
async function loadContent() {
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=get-content`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (data.success) {
            contentData = data.data;
            populateCurrentSection();
        }
    } catch (error) {
        console.error('Load content error:', error);
        showToast('Failed to load content', 'error');
    }
}

// Generic update content helper function
async function updateContent(section, sectionData) {
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=update-section`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                section: section,
                data: sectionData
            })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error || 'Failed to update');
        }
        
        return data;
    } catch (error) {
        console.error('Update error:', error);
        showToast('Failed to save changes', 'error');
        throw error;
    }
}

// Switch section
function switchSection(section) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    // Update section title
    const titles = {
        'profile': 'Profile',
        'skills': 'Skills',
        'experience': 'Experience',
        'education': 'Education',
        'projects': 'Projects',
        'certifications': 'Certifications',
        'documents': 'Documents',
        'settings': 'Settings'
    };
    document.getElementById('sectionTitle').textContent = titles[section];
    
    // Hide all sections
    document.querySelectorAll('.section-content').forEach(sec => {
        sec.style.display = 'none';
    });
    
    // Show current section
    document.getElementById(`${section}Section`).style.display = 'block';
    
    currentSection = section;
    populateCurrentSection();
}

// Populate current section with data
function populateCurrentSection() {
    if (!contentData) return;
    
    switch(currentSection) {
        case 'profile':
            populateProfile();
            break;
        case 'skills':
            populateSkills();
            break;
        case 'experience':
            populateExperience();
            break;
        case 'education':
            populateEducation();
            break;
        case 'projects':
            populateProjects();
            break;
        case 'certifications':
            populateCertifications();
            break;
        case 'documents':
            populateDocuments();
            break;
        case 'settings':
            populateSettings();
            break;
    }
}

// Populate profile form
function populateProfile() {
    const profile = contentData.profile || {};
    
    document.getElementById('profileName').value = profile.name || '';
    document.getElementById('profileTitle').value = profile.title || '';
    document.getElementById('profileEmail').value = profile.email || '';
    document.getElementById('profilePhone').value = profile.phone || '';
    document.getElementById('profileLocation').value = profile.location || '';
    document.getElementById('profileBio').value = profile.bio || '';
    document.getElementById('profileAvatar').value = profile.avatar || '';
    
    // Update avatar preview
    if (profile.avatar) {
        updateAvatarPreview(profile.avatar);
    }
    
    const social = profile.social || {};
    document.getElementById('socialLinkedin').value = social.linkedin || '';
    document.getElementById('socialGithub').value = social.github || '';
    document.getElementById('socialTwitter').value = social.twitter || '';
    document.getElementById('socialWebsite').value = social.website || '';
}

// Handle profile form submit
async function handleProfileSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const profile = {
        name: formData.get('name'),
        title: formData.get('title'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        location: formData.get('location'),
        bio: formData.get('bio'),
        avatar: formData.get('avatar'),
        social: {
            linkedin: formData.get('linkedin'),
            github: formData.get('github'),
            twitter: formData.get('twitter'),
            website: formData.get('website')
        }
    };
    
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=update-section`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                section: 'profile',
                data: profile
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            contentData.profile = profile;
            showToast('Profile updated successfully!');
        } else {
            showToast('Failed to update profile', 'error');
        }
    } catch (error) {
        console.error('Update error:', error);
        showToast('Network error', 'error');
    }
}

// Populate skills
function populateSkills() {
    const skills = contentData.skills || [];
    const container = document.getElementById('skillsContainer');
    
    container.innerHTML = skills.map((category, index) => `
        <div class="card skill-category">
            <div class="skill-category-header">
                <h3>${category.category}</h3>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="addSkillItem(${index})">Add Skill</button>
                    <button class="btn btn-danger" onclick="deleteSkillCategory(${index})">Delete Category</button>
                </div>
            </div>
            <div id="skillItems${index}">
                ${category.items.map((skill, skillIndex) => `
                    <div class="skill-item">
                        <span class="skill-name">${skill.name}</span>
                        <span class="skill-level">${skill.level}%</span>
                        <button class="btn btn-danger" onclick="deleteSkillItem(${index}, ${skillIndex})">Delete</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Populate experience
function populateExperience() {
    const experience = contentData.experience || [];
    const container = document.getElementById('experienceContainer');
    
    container.innerHTML = experience.map(exp => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${exp.title}</div>
                    <div class="card-subtitle">${exp.company} • ${exp.location}</div>
                    <div class="card-subtitle">${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}</div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="editExperience(${exp.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem('experience', ${exp.id})">Delete</button>
                </div>
            </div>
            <div class="card-body">
                <p>${exp.description}</p>
                ${exp.achievements && exp.achievements.length > 0 ? `
                    <ul>
                        ${exp.achievements.map(ach => `<li>${ach}</li>`).join('')}
                    </ul>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Populate education
function populateEducation() {
    const education = contentData.education || [];
    const container = document.getElementById('educationContainer');
    
    container.innerHTML = education.map(edu => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${edu.degree}</div>
                    <div class="card-subtitle">${edu.institution} • ${edu.location}</div>
                    <div class="card-subtitle">${edu.startDate} - ${edu.endDate}</div>
                    ${edu.gpa ? `<div class="card-subtitle">GPA: ${edu.gpa}</div>` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="editEducation(${edu.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem('education', ${edu.id})">Delete</button>
                </div>
            </div>
            ${edu.description ? `<div class="card-body"><p>${edu.description}</p></div>` : ''}
        </div>
    `).join('');
}

// Populate projects
function populateProjects() {
    const projects = contentData.projects || [];
    const container = document.getElementById('projectsContainer');
    
    container.innerHTML = projects.map(project => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">
                        ${project.title}
                        ${project.featured ? '<span class="badge badge-success">Featured</span>' : ''}
                    </div>
                    <div class="card-subtitle">
                        ${project.technologies.map(tech => `<span class="badge badge-primary">${tech}</span>`).join('')}
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="editProject(${project.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem('projects', ${project.id})">Delete</button>
                </div>
            </div>
            <div class="card-body">
                <p>${project.description}</p>
            </div>
        </div>
    `).join('');
}

// Populate certifications
function populateCertifications() {
    const certifications = contentData.certifications || [];
    const container = document.getElementById('certificationsContainer');
    
    container.innerHTML = certifications.map(cert => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${cert.name}</div>
                    <div class="card-subtitle">${cert.issuer} • ${cert.date}</div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-danger" onclick="deleteItem('certifications', ${cert.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Populate documents
function populateDocuments() {
    const documents = contentData.documents || [];
    const container = document.getElementById('documentsContainer');
    
    container.innerHTML = documents.map(doc => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${doc.name}</div>
                    <div class="card-subtitle">${doc.type.toUpperCase()} • Uploaded: ${doc.uploadDate}</div>
                </div>
                <div class="card-actions">
                    <a href="../${doc.path}" class="btn btn-primary" target="_blank">View</a>
                    <button class="btn btn-danger" onclick="deleteItem('documents', ${doc.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Populate settings
async function populateSettings() {
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=get-settings-public`);
        const data = await response.json();
        
        if (data.success) {
            const site = data.data.site || {};
            const features = data.data.features || {};
            
            document.getElementById('siteTitle').value = site.title || '';
            document.getElementById('siteDescription').value = site.description || '';
            document.getElementById('sitePrimaryColor').value = site.primaryColor || '#3498db';
            document.getElementById('siteSecondaryColor').value = site.secondaryColor || '#2c3e50';
            
            document.getElementById('featureContactForm').checked = features.contactForm || false;
            document.getElementById('featureDownloadCV').checked = features.downloadCV || false;
        }
    } catch (error) {
        console.error('Load settings error:', error);
    }
}

// Handle settings form submit
async function handleSettingsSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const settings = {
        site: {
            title: formData.get('title'),
            description: formData.get('description'),
            primaryColor: formData.get('primaryColor'),
            secondaryColor: formData.get('secondaryColor')
        },
        features: {
            contactForm: document.getElementById('featureContactForm').checked,
            downloadCV: document.getElementById('featureDownloadCV').checked
        }
    };
    
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=update-settings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(settings)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast('Settings updated successfully!');
        } else {
            showToast('Failed to update settings', 'error');
        }
    } catch (error) {
        console.error('Update error:', error);
        showToast('Network error', 'error');
    }
}

// Delete item from array section
async function deleteItem(section, id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/api.php?endpoint=delete-item`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ section, id })
        });
        
        const data = await response.json();
        
        if (data.success) {
            await loadContent();
            showToast('Item deleted successfully!');
        } else {
            showToast('Failed to delete item', 'error');
        }
    } catch (error) {
        console.error('Delete error:', error);
        showToast('Network error', 'error');
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('successMessage');
    toast.textContent = message;
    toast.style.background = type === 'error' ? '#e74c3c' : '#27ae60';
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Experience Modal Functions
function showExperienceModal(id = null) {
    const item = id ? contentData.experience.find(e => e.id === id) : null;
    const title = id ? 'Edit Experience' : 'Add Experience';
    const formHtml = `
        <h3>${title}</h3>
        <form id="experienceForm">
            <input type="text" id="expTitle" placeholder="Job Title" value="${item?.title || ''}" required>
            <input type="text" id="expCompany" placeholder="Company Name" value="${item?.company || ''}" required>
            <input type="text" id="expLocation" placeholder="Location" value="${item?.location || ''}" required>
            <input type="month" id="expStart" placeholder="Start Date" value="${item?.startDate || ''}" required>
            <input type="month" id="expEnd" placeholder="End Date" value="${item?.endDate || ''}" ${item?.current ? '' : 'required'}>
            <label><input type="checkbox" id="expCurrent" ${item?.current ? 'checked' : ''}> Current Position</label>
            <textarea id="expDesc" placeholder="Description" required>${item?.description || ''}</textarea>
            <textarea id="expAch" placeholder="Achievements (one per line)">${item?.achievements?.join('\n') || ''}</textarea>
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('experienceForm').onsubmit = (e) => saveExperience(e, id);
    document.getElementById('expCurrent').onchange = (e) => {
        document.getElementById('expEnd').disabled = e.target.checked;
        if (e.target.checked) document.getElementById('expEnd').value = 'Present';
    };
}

async function saveExperience(e, id) {
    e.preventDefault();
    const data = {
        id: id || Date.now(),
        title: document.getElementById('expTitle').value,
        company: document.getElementById('expCompany').value,
        location: document.getElementById('expLocation').value,
        startDate: document.getElementById('expStart').value,
        endDate: document.getElementById('expCurrent').checked ? 'Present' : document.getElementById('expEnd').value,
        current: document.getElementById('expCurrent').checked,
        description: document.getElementById('expDesc').value,
        achievements: document.getElementById('expAch').value.split('\n').filter(a => a.trim())
    };
    
    if (id) {
        const index = contentData.experience.findIndex(e => e.id === id);
        contentData.experience[index] = data;
    } else {
        contentData.experience.push(data);
    }
    
    await updateContent('experience', contentData.experience);
    closeModal();
    renderExperience();
    showToast('Experience saved successfully!');
}

// Education Modal Functions
function showEducationModal(id = null) {
    const item = id ? contentData.education.find(e => e.id === id) : null;
    const title = id ? 'Edit Education' : 'Add Education';
    const formHtml = `
        <h3>${title}</h3>
        <form id="educationForm">
            <input type="text" id="eduDegree" placeholder="Degree/Certificate" value="${item?.degree || ''}" required>
            <input type="text" id="eduInst" placeholder="Institution" value="${item?.institution || ''}" required>
            <input type="text" id="eduLoc" placeholder="Location" value="${item?.location || ''}" required>
            <input type="month" id="eduStart" placeholder="Start Date" value="${item?.startDate || ''}" required>
            <input type="month" id="eduEnd" placeholder="End Date" value="${item?.endDate || ''}" required>
            <input type="text" id="eduGpa" placeholder="GPA/Grade" value="${item?.gpa || ''}">
            <textarea id="eduDesc" placeholder="Description">${item?.description || ''}</textarea>
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('educationForm').onsubmit = (e) => saveEducation(e, id);
}

async function saveEducation(e, id) {
    e.preventDefault();
    const data = {
        id: id || Date.now(),
        degree: document.getElementById('eduDegree').value,
        institution: document.getElementById('eduInst').value,
        location: document.getElementById('eduLoc').value,
        startDate: document.getElementById('eduStart').value,
        endDate: document.getElementById('eduEnd').value,
        gpa: document.getElementById('eduGpa').value,
        description: document.getElementById('eduDesc').value
    };
    
    if (id) {
        const index = contentData.education.findIndex(e => e.id === id);
        contentData.education[index] = data;
    } else {
        contentData.education.push(data);
    }
    
    await updateContent('education', contentData.education);
    closeModal();
    renderEducation();
    showToast('Education saved successfully!');
}

// Project Modal Functions
function showProjectModal(id = null) {
    const item = id ? contentData.projects.find(p => p.id === id) : null;
    const title = id ? 'Edit Project' : 'Add Project';
    const formHtml = `
        <h3>${title}</h3>
        <form id="projectForm">
            <input type="text" id="projTitle" placeholder="Project Title" value="${item?.title || ''}" required>
            <textarea id="projDesc" placeholder="Description" required>${item?.description || ''}</textarea>
            <input type="text" id="projTech" placeholder="Technologies (comma-separated)" value="${item?.technologies?.join(', ') || ''}" required>
            <input type="text" id="projImage" placeholder="Image Path" value="${item?.image || ''}">
            <input type="url" id="projLink" placeholder="Live Link" value="${item?.link || ''}">
            <input type="url" id="projGithub" placeholder="GitHub Link" value="${item?.github || ''}">
            <label><input type="checkbox" id="projFeatured" ${item?.featured ? 'checked' : ''}> Featured Project</label>
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('projectForm').onsubmit = (e) => saveProject(e, id);
}

async function saveProject(e, id) {
    e.preventDefault();
    const data = {
        id: id || Date.now(),
        title: document.getElementById('projTitle').value,
        description: document.getElementById('projDesc').value,
        technologies: document.getElementById('projTech').value.split(',').map(t => t.trim()),
        image: document.getElementById('projImage').value,
        link: document.getElementById('projLink').value,
        github: document.getElementById('projGithub').value,
        featured: document.getElementById('projFeatured').checked
    };
    
    if (id) {
        const index = contentData.projects.findIndex(p => p.id === id);
        contentData.projects[index] = data;
    } else {
        contentData.projects.push(data);
    }
    
    await updateContent('projects', contentData.projects);
    closeModal();
    renderProjects();
    showToast('Project saved successfully!');
}

// Certification Modal Functions
function showCertificationModal(id = null) {
    const item = id ? contentData.certifications.find(c => c.id === id) : null;
    const title = id ? 'Edit Certification' : 'Add Certification';
    const formHtml = `
        <h3>${title}</h3>
        <form id="certForm">
            <input type="text" id="certName" placeholder="Certification Name" value="${item?.name || ''}" required>
            <input type="text" id="certIssuer" placeholder="Issuing Organization" value="${item?.issuer || ''}" required>
            <input type="month" id="certDate" placeholder="Date Issued" value="${item?.date || ''}" required>
            <input type="text" id="certId" placeholder="Credential ID" value="${item?.credentialId || ''}">
            <input type="url" id="certLink" placeholder="Verification Link" value="${item?.link || ''}">
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('certForm').onsubmit = (e) => saveCertification(e, id);
}

async function saveCertification(e, id) {
    e.preventDefault();
    const data = {
        id: id || Date.now(),
        name: document.getElementById('certName').value,
        issuer: document.getElementById('certIssuer').value,
        date: document.getElementById('certDate').value,
        credentialId: document.getElementById('certId').value,
        link: document.getElementById('certLink').value
    };
    
    if (id) {
        const index = contentData.certifications.findIndex(c => c.id === id);
        contentData.certifications[index] = data;
    } else {
        contentData.certifications.push(data);
    }
    
    await updateContent('certifications', contentData.certifications);
    closeModal();
    renderCertifications();
    showToast('Certification saved successfully!');
}

// Document Upload Function
function showDocumentModal() {
    const formHtml = `
        <h3>Upload Document</h3>
        <form id="documentForm">
            <input type="text" id="docName" placeholder="Document Name" required>
            <input type="text" id="docType" placeholder="File Type (e.g., pdf, doc)" required>
            <input type="text" id="docPath" placeholder="File Path (e.g., documents/cv.pdf)" required>
            <p style="color: #7f8c8d; font-size: 14px;">Note: Upload file to server first, then enter the path here.</p>
            <button type="submit" class="btn-primary">Save</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('documentForm').onsubmit = saveDocument;
}

async function saveDocument(e) {
    e.preventDefault();
    const data = {
        id: Date.now(),
        name: document.getElementById('docName').value,
        type: document.getElementById('docType').value,
        path: document.getElementById('docPath').value,
        uploadDate: new Date().toISOString().split('T')[0]
    };
    
    contentData.documents.push(data);
    await updateContent('documents', contentData.documents);
    closeModal();
    showToast('Document added successfully!');
}

// Skill Category Functions
function addSkillCategory() {
    const formHtml = `
        <h3>Add Skill Category</h3>
        <form id="categoryForm">
            <input type="text" id="catName" placeholder="Category Name (e.g., Programming Languages)" required>
            <button type="submit" class="btn-primary">Add Category</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('categoryForm').onsubmit = saveSkillCategory;
}

async function saveSkillCategory(e) {
    e.preventDefault();
    const newCategory = {
        category: document.getElementById('catName').value,
        items: []
    };
    contentData.skills.push(newCategory);
    await updateContent('skills', contentData.skills);
    closeModal();
    renderSkills();
    showToast('Skill category added successfully!');
}

function addSkillItem(categoryIndex) {
    const formHtml = `
        <h3>Add Skill</h3>
        <form id="skillForm">
            <input type="text" id="skillName" placeholder="Skill Name" required>
            <input type="number" id="skillLevel" placeholder="Proficiency Level (1-100)" min="1" max="100" value="80" required>
            <button type="submit" class="btn-primary">Add Skill</button>
            <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        </form>
    `;
    showModal(formHtml);
    document.getElementById('skillForm').onsubmit = (e) => saveSkillItem(e, categoryIndex);
}

async function saveSkillItem(e, categoryIndex) {
    e.preventDefault();
    const newSkill = {
        name: document.getElementById('skillName').value,
        level: parseInt(document.getElementById('skillLevel').value)
    };
    contentData.skills[categoryIndex].items.push(newSkill);
    await updateContent('skills', contentData.skills);
    closeModal();
    renderSkills();
    showToast('Skill added successfully!');
}

async function deleteSkillCategory(index) {
    if (!confirm('Are you sure you want to delete this skill category?')) return;
    contentData.skills.splice(index, 1);
    await updateContent('skills', contentData.skills);
    renderSkills();
    showToast('Skill category deleted successfully!');
}

async function deleteSkillItem(categoryIndex, skillIndex) {
    if (!confirm('Are you sure you want to delete this skill?')) return;
    contentData.skills[categoryIndex].items.splice(skillIndex, 1);
    await updateContent('skills', contentData.skills);
    renderSkills();
    showToast('Skill deleted successfully!');
}

// Modal Helper Functions
function showModal(html) {
    const modalHtml = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                ${html}
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

function editExperience(id) {
    showExperienceModal(id);
}

// Handle avatar file upload
async function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Please select an image file', 'error');
        return;
    }
    
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image must be less than 5MB', 'error');
        return;
    }
    
    // Show loading state
    const previewImg = document.getElementById('avatarPreviewImg');
    const placeholder = document.getElementById('avatarPlaceholder');
    placeholder.textContent = 'Uploading...';
    
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${API_BASE}/upload.php`, {
            method: 'POST',
            credentials: 'include',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update the avatar input field
            document.getElementById('profileAvatar').value = data.path;
            
            // Update preview
            updateAvatarPreview(data.path);
            
            showToast('Image uploaded successfully', 'success');
        } else {
            showToast(data.message || 'Upload failed', 'error');
            placeholder.textContent = 'No image selected';
        }
    } catch (error) {
        console.error('Upload error:', error);
        showToast('Failed to upload image', 'error');
        placeholder.textContent = 'No image selected';
    }
}

// Update avatar preview
function updateAvatarPreview(imagePath) {
    const previewImg = document.getElementById('avatarPreviewImg');
    const placeholder = document.getElementById('avatarPlaceholder');
    
    if (imagePath) {
        // Add ../ to go up from admin folder to root
        const fullPath = imagePath.startsWith('http') ? imagePath : `../${imagePath}`;
        previewImg.src = fullPath;
        previewImg.style.display = 'block';
        placeholder.style.display = 'none';
    } else {
        previewImg.style.display = 'none';
        placeholder.style.display = 'block';
        placeholder.textContent = 'No image selected';
    }
}

function editEducation(id) {
    showEducationModal(id);
}

function editProject(id) {
    showProjectModal(id);
}
