/**
 * Portfolio Website Script
 * Copyright (c) 2025 Vincent Anari Nyambasora
 * All rights reserved.
 * 
 * This code is proprietary and confidential.
 * Unauthorized copying, modification, distribution, or use
 * of this software, via any medium, is strictly prohibited.
 */

// API Configuration
const API_BASE = 'cms';

// Global data
let portfolioData = null;
let siteSettings = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded fired');
    loadPortfolioData();
    setupEventListeners();
    updateCurrentYear();
});

// Load portfolio data from CMS
async function loadPortfolioData() {
    console.log('loadPortfolioData called');
    try {
        // Load content
        console.log('Fetching from:', `${API_BASE}/api.php?endpoint=get-content`);
        const contentResponse = await fetch(`${API_BASE}/api.php?endpoint=get-content`);
        console.log('Response received:', contentResponse);
        
        if (!contentResponse.ok) {
            console.error('API request failed:', contentResponse.status, contentResponse.statusText);
            showError('Failed to load portfolio data. Please check server configuration.');
            hideLoading();
            return;
        }
        
        const contentData = await contentResponse.json();
        console.log('Content data:', contentData);
        
        if (contentData.success) {
            console.log('Content loaded successfully, calling populateWebsite');
            portfolioData = contentData.data;
            populateWebsite();
        } else {
            console.error('API returned success=false:', contentData);
            showError('Failed to load content: ' + (contentData.message || 'Unknown error'));
        }
        
        // Load settings
        const settingsResponse = await fetch(`${API_BASE}/api.php?endpoint=get-settings-public`);
        const settingsData = await settingsResponse.json();
        
        if (settingsData.success) {
            siteSettings = settingsData.data;
            applySettings();
        }
        
        // Hide loading screen
        hideLoading();
    } catch (error) {
        console.error('Failed to load portfolio data:', error);
        showError('Network error loading data: ' + error.message);
        hideLoading();
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: #e74c3c; color: white; padding: 15px 30px; border-radius: 5px; z-index: 10000; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => errorDiv.remove(), 10000);
}

// Hide loading screen
function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        setTimeout(() => {
            loading.classList.add('hidden');
        }, 500);
    }
}

// Populate website with data
function populateWebsite() {
    console.log('populateWebsite called with data:', portfolioData);
    if (!portfolioData) {
        console.error('No portfolio data available');
        return;
    }
    
    console.log('Calling populate functions...');
    populateHero();
    populateAbout();
    populateSkills();
    populateExperience();
    populateEducation();
    populateProjects();
    populateCertifications();
    populateContact();
    console.log('All populate functions called');
}

// Populate hero section
function populateHero() {
    const profile = portfolioData.profile || {};
    
    // Helper function to safely set element content
    const setElement = (id, content) => {
        const element = document.getElementById(id);
        if (element) element.textContent = content;
    };
    
    setElement('navName', profile.name || 'Portfolio');
    setElement('heroName', profile.name || 'Your Name');
    setElement('heroTitle', profile.title || 'Professional Title');
    setElement('heroBio', profile.bio || 'Welcome to my portfolio');
    setElement('footerName', profile.name || 'Portfolio');
    setElement('footerEmail', profile.email || '');
    
    // Avatar
    if (profile.avatar) {
        const avatarEl = document.getElementById('heroAvatar');
        if (avatarEl) {
            avatarEl.src = profile.avatar;
            avatarEl.alt = profile.name || 'Profile Picture';
        }
    }
    
    // Social links
    const social = profile.social || {};
    const socialContainer = document.getElementById('heroSocial');
    const footerSocialContainer = document.getElementById('footerSocial');
    
    if (socialContainer) socialContainer.innerHTML = '';
    if (footerSocialContainer) footerSocialContainer.innerHTML = '';
    
    if (social.linkedin) {
        const link = `<a href="${social.linkedin}" target="_blank"><i class="fab fa-linkedin-in"></i></a>`;
        if (socialContainer) socialContainer.innerHTML += link;
        if (footerSocialContainer) footerSocialContainer.innerHTML += link;
    }
    if (social.github) {
        const link = `<a href="${social.github}" target="_blank"><i class="fab fa-github"></i></a>`;
        if (socialContainer) socialContainer.innerHTML += link;
        if (footerSocialContainer) footerSocialContainer.innerHTML += link;
    }
    if (social.twitter) {
        const link = `<a href="${social.twitter}" target="_blank"><i class="fab fa-twitter"></i></a>`;
        if (socialContainer) socialContainer.innerHTML += link;
        if (footerSocialContainer) footerSocialContainer.innerHTML += link;
    }
    if (social.website) {
        const link = `<a href="${social.website}" target="_blank"><i class="fas fa-globe"></i></a>`;
        if (socialContainer) socialContainer.innerHTML += link;
        if (footerSocialContainer) footerSocialContainer.innerHTML += link;
    }
    
    // CV Download
    const documents = portfolioData.documents || [];
    const cvDoc = documents.find(doc => doc.type === 'pdf');
    if (cvDoc) {
        const downloadBtn = document.getElementById('downloadCV');
        if (downloadBtn) {
            downloadBtn.href = cvDoc.path;
            downloadBtn.download = cvDoc.name;
        }
    }
}

// Populate about section
function populateAbout() {
    const profile = portfolioData.profile || {};
    
    document.getElementById('aboutBio').textContent = profile.bio || '';
    document.getElementById('aboutEmail').textContent = profile.email || '';
    document.getElementById('aboutPhone').textContent = profile.phone || '';
    document.getElementById('aboutLocation').textContent = profile.location || '';
}

// Populate skills section
function populateSkills() {
    const skills = portfolioData.skills || [];
    const container = document.getElementById('skillsContainer');
    
    container.innerHTML = skills.map(category => `
        <div class="skill-category">
            <h3>${category.category}</h3>
            ${category.items.map(skill => `
                <div class="skill-item">
                    <div class="skill-name">
                        <span>${skill.name}</span>
                        <span>${skill.level}%</span>
                    </div>
                    <div class="skill-bar">
                        <div class="skill-progress" style="width: ${skill.level}%"></div>
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');
    
    // Animate skill bars when in view
    animateSkillBars();
}

// Animate skill bars
function animateSkillBars() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBars = entry.target.querySelectorAll('.skill-progress');
                progressBars.forEach(bar => {
                    const width = bar.style.width;
                    bar.style.width = '0%';
                    setTimeout(() => {
                        bar.style.width = width;
                    }, 100);
                });
            }
        });
    });
    
    document.querySelectorAll('.skill-category').forEach(category => {
        observer.observe(category);
    });
}

// Populate experience section
function populateExperience() {
    const experience = portfolioData.experience || [];
    const container = document.getElementById('experienceContainer');
    
    container.innerHTML = experience.map(exp => `
        <div class="timeline-item">
            <div class="timeline-content">
                <h3 class="timeline-title">${exp.title}</h3>
                <div class="timeline-subtitle">
                    ${exp.company} • ${exp.location}<br>
                    ${exp.startDate} - ${exp.current ? 'Present' : exp.endDate}
                </div>
                <div class="timeline-description">
                    <p>${exp.description}</p>
                    ${exp.achievements && exp.achievements.length > 0 ? `
                        <ul>
                            ${exp.achievements.map(ach => `<li>${ach}</li>`).join('')}
                        </ul>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Populate education section
function populateEducation() {
    const education = portfolioData.education || [];
    const container = document.getElementById('educationContainer');
    
    container.innerHTML = education.map(edu => `
        <div class="timeline-item">
            <div class="timeline-content">
                <h3 class="timeline-title">${edu.degree}</h3>
                <div class="timeline-subtitle">
                    ${edu.institution} • ${edu.location}<br>
                    ${edu.startDate} - ${edu.endDate}
                    ${edu.gpa ? `<br>GPA: ${edu.gpa}` : ''}
                </div>
                ${edu.description ? `
                    <div class="timeline-description">
                        <p>${edu.description}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Populate projects section
function populateProjects() {
    const projects = portfolioData.projects || [];
    const container = document.getElementById('projectsContainer');
    
    container.innerHTML = projects.map(project => `
        <div class="project-card" data-featured="${project.featured ? 'true' : 'false'}">
            <div class="project-image">
                <img src="${project.image || 'images/portfolio1.jpg'}" alt="${project.title}">
                ${project.featured ? '<span class="project-badge">Featured</span>' : ''}
            </div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.description}</p>
                <div class="project-technologies">
                    ${project.technologies.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                </div>
                <div class="project-links">
                    ${project.link ? `<a href="${project.link}" target="_blank"><i class="fas fa-external-link-alt"></i> Live Demo</a>` : ''}
                    ${project.github ? `<a href="${project.github}" target="_blank"><i class="fab fa-github"></i> Source Code</a>` : ''}
                </div>
            </div>
        </div>
    `).join('');
    
    // Setup project filter
    setupProjectFilter();
}

// Setup project filter
function setupProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            
            // Filter projects
            projectCards.forEach(card => {
                if (filter === 'all') {
                    card.style.display = 'block';
                } else if (filter === 'featured') {
                    card.style.display = card.getAttribute('data-featured') === 'true' ? 'block' : 'none';
                }
            });
        });
    });
}

// Populate certifications
function populateCertifications() {
    const certifications = portfolioData.certifications || [];
    const container = document.getElementById('certificationsContainer');
    
    container.innerHTML = certifications.map(cert => `
        <div class="certification-card">
            <h3 class="certification-name">${cert.name}</h3>
            <p class="certification-issuer">${cert.issuer}</p>
            <p class="certification-date">${cert.date}</p>
            ${cert.link ? `<a href="${cert.link}" target="_blank" style="color: var(--primary-color); text-decoration: none; font-weight: 500;"><i class="fas fa-external-link-alt"></i> View Credential</a>` : ''}
        </div>
    `).join('');
}

// Populate contact section
function populateContact() {
    const profile = portfolioData.profile || {};
    const social = profile.social || {};
    
    document.getElementById('contactEmail').textContent = profile.email || '';
    document.getElementById('contactPhone').textContent = profile.phone || '';
    document.getElementById('contactLocation').textContent = profile.location || '';
    
    // Social links
    const socialContainer = document.getElementById('contactSocial');
    socialContainer.innerHTML = '';
    
    if (social.linkedin) {
        socialContainer.innerHTML += `<a href="${social.linkedin}" target="_blank"><i class="fab fa-linkedin-in"></i></a>`;
    }
    if (social.github) {
        socialContainer.innerHTML += `<a href="${social.github}" target="_blank"><i class="fab fa-github"></i></a>`;
    }
    if (social.twitter) {
        socialContainer.innerHTML += `<a href="${social.twitter}" target="_blank"><i class="fab fa-twitter"></i></a>`;
    }
    if (social.website) {
        socialContainer.innerHTML += `<a href="${social.website}" target="_blank"><i class="fas fa-globe"></i></a>`;
    }
}

// Apply site settings
function applySettings() {
    if (!siteSettings) return;
    
    const site = siteSettings.site || {};
    
    // Update meta tags
    if (site.title) {
        document.title = site.title;
    }
    
    // Apply colors
    if (site.primaryColor) {
        document.documentElement.style.setProperty('--primary-color', site.primaryColor);
    }
    if (site.secondaryColor) {
        document.documentElement.style.setProperty('--secondary-color', site.secondaryColor);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
    
    // Close menu when link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            
            // Update active link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Update active nav link based on scroll position
        updateActiveNavLink();
        
        // Show/hide scroll to top button
        const scrollTopBtn = document.getElementById('scrollTopBtn');
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });
    
    // Scroll to top button
    document.getElementById('scrollTopBtn').addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Contact form
    document.getElementById('contactForm').addEventListener('submit', handleContactForm);
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Update active nav link based on scroll position
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;
    
    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Handle contact form submission
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message')
    };
    
    // For now, just log the data
    // In production, you would send this to a backend endpoint
    console.log('Contact form submitted:', data);
    alert('Thank you for your message! I will get back to you soon.');
    e.target.reset();
}

// Update current year in footer
function updateCurrentYear() {
    document.getElementById('currentYear').textContent = new Date().getFullYear();
}

// Intersection Observer for animations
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

// Observe elements for animation
window.addEventListener('load', () => {
    const animateElements = document.querySelectorAll('.timeline-item, .project-card, .certification-card');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});
