// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger?.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Close mobile menu when link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
    });
});

// Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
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

// Form Submission
const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.querySelector('input[name="name"]').value,
        mobile: document.querySelector('input[name="mobile"]').value,
        service: document.querySelector('select[name="service"]').value,
        message: document.querySelector('textarea[name="message"]').value,
        timestamp: new Date().toLocaleString('hi-IN')
    };
    
    // Store in localStorage (for demo)
    let submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    submissions.push(formData);
    localStorage.setItem('submissions', JSON.stringify(submissions));
    
    // Show success message
    alert('धन्यवाद! आपल्या संदेशाचा स्वागत आहे. आमच्या टीम लवकरच आपल्या संपर्कात येईल.');
    
    // Reset form
    contactForm.reset();
    
    // In production, send data to server
    // await fetch('/api/contact', { method: 'POST', body: JSON.stringify(formData) });
});

// Sticky Navigation Effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    }
});

// Intersection Observer for Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Apply observer to cards
document.querySelectorAll('.service-card, .why-card, .testimonial-card, .gallery-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});

// Language Toggle
function toggleLanguage() {
    const currentLang = document.documentElement.lang;
    const newLang = currentLang === 'hi' ? 'en' : 'hi';
    document.documentElement.lang = newLang;
    
    // Update button
    document.querySelector('.language-toggle').textContent = newLang === 'hi' ? 'EN' : 'मराठी';
    
    // In production, load translated content
    console.log('Language switched to:', newLang);
}

// Add ripple effect to buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
    });
});

// Analytics (Optional)
function trackPageView() {
    const pageData = {
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };
    
    let pageViews = JSON.parse(localStorage.getItem('pageViews') || '[]');
    pageViews.push(pageData);
    localStorage.setItem('pageViews', JSON.stringify(pageViews));
}

trackPageView();

// Load submission data in admin (if needed)
function getSubmissions() {
    return JSON.parse(localStorage.getItem('submissions') || '[]');
}

// Export data as CSV (for admin)
function exportAsCSV() {
    const submissions = getSubmissions();
    let csv = 'Name,Mobile,Service,Message,Timestamp\n';
    
    submissions.forEach(sub => {
        csv += `"${sub.name}","${sub.mobile}","${sub.service}","${sub.message}","${sub.timestamp}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `submissions_${new Date().getTime()}.csv`;
    a.click();
}

// Navbar scroll effect
let lastScrollTop = 0;
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 100) {
        navbar.style.backgroundColor = 'rgba(11, 61, 89, 0.95)';
        navbar.style.backdropFilter = 'blur(10px)';
    } else {
        navbar.style.backgroundColor = '#0B3D59';
        navbar.style.backdropFilter = 'none';
    }
    
    lastScrollTop = scrollTop;
});