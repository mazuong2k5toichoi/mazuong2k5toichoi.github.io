// ==============================================
// PARTICLE NETWORK EFFECT
// ==============================================
class ParticleNetwork {
    constructor() {
        this.canvas = document.getElementById('mouse-particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: -9999, y: -9999 };
        this.connectDistance = 200;
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        document.addEventListener('mousemove', (e) => this.updateMouse(e));
        this.generateParticles();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        // Regenerate particles on resize
        this.particles = [];
        this.generateParticles();
    }
    
    generateParticles() {
        const numParticles = Math.floor((this.canvas.width * this.canvas.height) / 25000);
        
        for (let i = 0; i < numParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                baseX: 0,
                baseY: 0,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: 2 + Math.random() * 2
            });
        }
        
        // Store base positions
        this.particles.forEach(p => {
            p.baseX = p.x;
            p.baseY = p.y;
        });
    }
    
    updateMouse(event) {
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
    }
    
    updateParticles() {
        for (const p of this.particles) {
            // Gentle drift
            p.vx += (Math.random() - 0.5) * 0.1;
            p.vy += (Math.random() - 0.5) * 0.1;
            
            // Damping
            p.vx *= 0.98;
            p.vy *= 0.98;
            
            // Update position
            p.x += p.vx;
            p.y += p.vy;
            
            // Soft boundary - particles gently return towards their base position
            const dx = p.x - p.baseX;
            const dy = p.y - p.baseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 100) {
                const force = dist / 1000;
                p.vx -= (dx / dist) * force;
                p.vy -= (dy / dist) * force;
            }
            
            // Keep particles in bounds
            if (p.x < 0) p.x = this.canvas.width;
            if (p.x > this.canvas.width) p.x = 0;
            if (p.y < 0) p.y = this.canvas.height;
            if (p.y > this.canvas.height) p.y = 0;
        }
    }
    
    drawParticles() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections between particles and mouse
        for (const p of this.particles) {
            const dxMouse = p.x - this.mouse.x;
            const dyMouse = p.y - this.mouse.y;
            const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
            
            // Connect to mouse
            if (distMouse < this.connectDistance) {
                const opacity = (1 - distMouse / this.connectDistance) * 0.6;
                this.ctx.strokeStyle = `rgba(39, 209, 255, ${opacity})`;
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.moveTo(p.x, p.y);
                this.ctx.lineTo(this.mouse.x, this.mouse.y);
                this.ctx.stroke();
            }
        }
        
        // Draw connections between nearby particles
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 120) {
                    const opacity = (1 - dist / 120) * 0.25;
                    this.ctx.strokeStyle = `rgba(39, 209, 255, ${opacity})`;
                    this.ctx.lineWidth = 0.8;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
        
        // Draw particles
        for (const p of this.particles) {
            this.ctx.fillStyle = 'rgba(39, 209, 255, 0.8)';
            this.ctx.shadowColor = 'rgba(39, 209, 255, 0.6)';
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.shadowBlur = 0;
    }
    
    animate() {
        this.updateParticles();
        this.drawParticles();
        requestAnimationFrame(() => this.animate());
    }
}

// ==============================================
// MOUSE TRACKING FOR BACKGROUND ORBS
// ==============================================
const MouseTracker = {
    mouse: { x: 0, y: 0 },
    orbs: [],
    velocities: [
        { x: 0, y: 0 },
        { x: 0, y: 0 }
    ],
    
    init() {
        this.orbs = document.querySelectorAll('.gradient-orb');
        document.addEventListener('mousemove', (event) => this.updateMouse(event));
        this.animate();
    },
    
    updateMouse(event) {
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
    },
    
    animate() {
        this.orbs.forEach((orb, index) => {
            const rect = orb.getBoundingClientRect();
            const orbCenterX = rect.left + rect.width / 2;
            const orbCenterY = rect.top + rect.height / 2;
            
            // Calculate direction towards mouse
            const dx = this.mouse.x - orbCenterX;
            const dy = this.mouse.y - orbCenterY;
            const distance = Math.hypot(dx, dy);
            
            // Smooth acceleration towards mouse (with damping)
            const maxDistance = 500;
            const influence = Math.max(0, 1 - distance / maxDistance);
            
            this.velocities[index].x += (dx / distance || 0) * influence * 1.2;
            this.velocities[index].y += (dy / distance || 0) * influence * 1.2;
            
            // Apply friction
            this.velocities[index].x *= 0.90;
            this.velocities[index].y *= 0.90;
            
            // Limit velocity
            const maxVelocity = 25;
            const currentVelocity = Math.hypot(this.velocities[index].x, this.velocities[index].y);
            if (currentVelocity > maxVelocity) {
                const scale = maxVelocity / currentVelocity;
                this.velocities[index].x *= scale;
                this.velocities[index].y *= scale;
            }
            
            // Apply transform with smooth easing
            const offsetX = this.velocities[index].x;
            const offsetY = this.velocities[index].y;
            orb.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        });
        
        requestAnimationFrame(() => this.animate());
    }
};

// ==============================================
// NAVIGATION MENU
// ==============================================
const MenuController = {
    sidemenu: null,
    
    init() {
        this.sidemenu = document.getElementById("sidemenu");
    },
    
    open() {
        this.sidemenu.style.right = "0";
    },
    
    close() {
        this.sidemenu.style.right = "-220px";
    }
};

// ==============================================
// FORM SUBMISSION
// ==============================================
const FormController = {
    scriptURL: 'paste-here-script-url',
    form: null,
    msgElement: null,
    
    init() {
        this.form = document.forms['submit-to-google-sheet'];
        this.msgElement = document.getElementById('msg');
        this.bindEvents();
    },
    
    bindEvents() {
        this.form.addEventListener('submit', (event) => this.handleSubmit(event));
    },
    
    handleSubmit(event) {
        event.preventDefault();
        
        fetch(this.scriptURL, { 
            method: 'POST', 
            body: new FormData(this.form) 
        })
        .then(() => {
            this.showMessage('Message Sent Successfully!');
            this.form.reset();
        })
        .catch(error => {
            console.error('Error!', error.message);
            this.showMessage('Failed to send message. Please try again.', true);
        });
    },
    
    showMessage(text, isError = false) {
        this.msgElement.innerHTML = text;
        this.msgElement.style.color = isError ? '#ff5e5e' : '#89f8ac';
        
        setTimeout(() => {
            this.msgElement.innerHTML = '';
        }, 3000);
    }
};

// ==============================================
// PROJECT DATA & CONTROLLER
// ==============================================
const ProjectController = {
    projects: {
        football: {
            title: 'Football ETL Pipeline',
            description: 'Developed an end-to-end football analytics pipeline with Dockerized services for extraction, transformation, and dashboard delivery through Streamlit.',
            stack: 'Stack: Python, Docker, ETL, Streamlit',
            link: 'https://github.com/Haidendoo/Football-etl-pipeline.git'
        },
        dwh: {
            title: 'Data Warehouse Analytics',
            description: 'Built a constellation data model for analytics, transformed data with dbt, and produced actionable business insights in Power BI with churn modeling support.',
            stack: 'Stack: SQL, dbt, Power BI, Gradient Boosting',
            link: 'https://github.com/07Akashh/Responsive-PortFolioDesign.git'
        },
        stream: {
            title: 'Video Streaming Compression',
            description: 'Implemented and compared compression strategies for video streaming to optimize bandwidth usage and maintain quality, especially for edge devices.',
            stack: 'Stack: Python, Video Processing, Optimization',
            link: 'https://github.com/Haidendoo/Video-Streaming-Compression.git'
        }
    },
    
    elements: {
        cards: null,
        triggers: null,
        title: null,
        description: null,
        stack: null,
        link: null
    },
    
    init() {
        this.elements.cards = document.querySelectorAll('.project-card');
        this.elements.triggers = document.querySelectorAll('.project-trigger');
        this.elements.title = document.getElementById('project-detail-title');
        this.elements.description = document.getElementById('project-detail-description');
        this.elements.stack = document.getElementById('project-detail-stack');
        this.elements.link = document.getElementById('project-detail-link');
        
        this.bindEvents();
    },
    
    bindEvents() {
        this.elements.triggers.forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                this.setActive(button.dataset.project);
            });
        });
        
        this.elements.cards.forEach(card => {
            card.addEventListener('click', () => this.setActive(card.dataset.project));
            card.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    this.setActive(card.dataset.project);
                }
            });
        });
    },
    
    setActive(projectKey) {
        const project = this.projects[projectKey];
        if (!project) return;
        
        // Update project details
        this.elements.title.textContent = project.title;
        this.elements.description.textContent = project.description;
        this.elements.stack.textContent = project.stack;
        this.elements.link.href = project.link;
        
        // Update active card
        this.elements.cards.forEach(card => {
            card.classList.toggle('active-project', card.dataset.project === projectKey);
        });
    }
};

// ==============================================
// PARTICLE ANIMATION
// ==============================================
class ParticleCover {
    constructor(container) {
        this.container = container;
        this.canvas = container.querySelector('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.mouse = { x: -9999, y: -9999, active: false };
        this.particles = [];
        this.running = false;
        this.rafId = null;
        
        this.config = {
            particleGap: 5,
            spring: 0.05,
            friction: 0.85,
            mouseInfluence: 60,
            mouseForce: 3.8,
            particleSizeMin: 1.8,
            particleSizeMax: 3.6
        };
        
        this.init();
        this.bindEvents();
    }
    
    init() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = Math.max(280, Math.floor(rect.width));
        this.canvas.height = Math.max(180, Math.floor(rect.height));
        this.buildShapeParticles();
        this.start();
    }
    
    start() {
        if (!this.running) {
            this.running = true;
            this.animate();
        }
    }
    
    pause() {
        this.running = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }
    
    buildShapeParticles() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const shapeCtx = offscreen.getContext('2d');
        
        const shapeType = this.container.dataset.shape || 'database';
        
        // Draw appropriate shape based on data attribute
        switch(shapeType) {
            case 'football':
                this.drawFootball(shapeCtx, w, h);
                break;
            case 'database':
                this.drawDatabaseShape(shapeCtx, w, h);
                break;
            case 'video':
                this.drawVideoWaves(shapeCtx, w, h);
                break;
            default:
                this.drawDatabaseShape(shapeCtx, w, h);
        }
        
        // Extract particles from shape
        this.particles = this.extractParticlesFromShape(shapeCtx, w, h);
    }
    
    drawFootball(ctx, width, height) {
        ctx.strokeStyle = '#27d1ff';
        ctx.lineWidth = Math.max(3, width * 0.015);
        ctx.fillStyle = 'rgba(39, 209, 255, 0.08)';
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.25;
        
        // Draw main football/sphere
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw vertical seam down middle
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - radius);
        ctx.lineTo(centerX, centerY + radius);
        ctx.stroke();
        
        // Draw horizontal bands
        for (let i = 1; i <= 3; i++) {
            const offset = (radius / 4) * i - (radius / 2);
            ctx.beginPath();
            ctx.ellipse(centerX, centerY + offset, radius * 0.85, radius * 0.15, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Add decorative stitches
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) {
            const x = centerX + (i * radius * 0.12);
            const y = centerY - Math.sqrt(Math.max(0, radius * radius - (i * radius * 0.12) ** 2)) * 0.8;
            if (i === -3) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    drawDatabaseShape(ctx, width, height) {
        ctx.strokeStyle = '#27d1ff';
        ctx.lineWidth = Math.max(3, width * 0.012);
        ctx.fillStyle = 'rgba(39, 209, 255, 0.08)';
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radiusWidth = width * 0.26;
        const radiusHeight = height * 0.11;
        const stackHeight = height * 0.28;
        
        // Top and bottom ellipses with connecting lines
        ctx.beginPath();
        ctx.ellipse(centerX, centerY - stackHeight / 2, radiusWidth, radiusHeight, 0, 0, Math.PI * 2);
        ctx.moveTo(centerX - radiusWidth, centerY - stackHeight / 2);
        ctx.lineTo(centerX - radiusWidth, centerY + stackHeight / 2);
        ctx.moveTo(centerX + radiusWidth, centerY - stackHeight / 2);
        ctx.lineTo(centerX + radiusWidth, centerY + stackHeight / 2);
        ctx.ellipse(centerX, centerY + stackHeight / 2, radiusWidth, radiusHeight, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        // Middle layers
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusWidth, radiusHeight * 0.95, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX, centerY + stackHeight * 0.22, radiusWidth, radiusHeight * 0.95, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    drawVideoWaves(ctx, width, height) {
        ctx.strokeStyle = '#27d1ff';
        ctx.lineWidth = Math.max(2, width * 0.01);
        ctx.fillStyle = 'rgba(39, 209, 255, 0.08)';
        
        const centerX = width / 2;
        const centerY = height / 2;
        const waveHeight = height * 0.15;
        const waveWidth = width * 0.3;
        
        // Draw concentric wave circles (like wireless/streaming signal)
        for (let wave = 1; wave <= 3; wave++) {
            const radius = (waveWidth / 3) * wave;
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Draw play button in center
        ctx.fillStyle = 'rgba(39, 209, 255, 0.15)';
        ctx.beginPath();
        const triangleSize = waveWidth * 0.4;
        ctx.moveTo(centerX + triangleSize * 0.6, centerY);
        ctx.lineTo(centerX - triangleSize * 0.35, centerY - triangleSize * 0.5);
        ctx.lineTo(centerX - triangleSize * 0.35, centerY + triangleSize * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Add forward indicators (motion lines)
        ctx.strokeStyle = '#27d1ff';
        for (let i = 1; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX + triangleSize * 0.8 + (i * width * 0.08), centerY - triangleSize * 0.3);
            ctx.lineTo(centerX + triangleSize * 0.8 + (i * width * 0.08), centerY + triangleSize * 0.3);
            ctx.stroke();
        }
    }
    
    extractParticlesFromShape(ctx, width, height) {
        const imageData = ctx.getImageData(0, 0, width, height).data;
        const particles = [];
        const gap = this.config.particleGap;
        
        for (let y = 0; y < height; y += gap) {
            for (let x = 0; x < width; x += gap) {
                const index = (y * width + x) * 4 + 3;
                if (imageData[index] > 40) {
                    particles.push({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        tx: x,
                        ty: y,
                        vx: 0,
                        vy: 0,
                        size: this.config.particleSizeMin + Math.random() * this.config.particleSizeMax
                    });
                }
            }
        }
        
        return particles;
    }
    
    bindEvents() {
        this.container.addEventListener('mousemove', (event) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = event.clientX - rect.left;
            this.mouse.y = event.clientY - rect.top;
            this.mouse.active = true;
        });
        
        this.container.addEventListener('mouseenter', () => {
            this.mouse.active = true;
        });
        
        this.container.addEventListener('mouseleave', () => {
            this.mouse.active = false;
            this.mouse.x = -9999;
            this.mouse.y = -9999;
        });
    }
    
    updateParticle(particle) {
        const { spring, friction, mouseInfluence, mouseForce } = this.config;
        
        // Spring force towards target
        const dxTarget = particle.tx - particle.x;
        const dyTarget = particle.ty - particle.y;
        particle.vx += dxTarget * spring;
        particle.vy += dyTarget * spring;
        
        // Mouse repulsion
        if (this.mouse.active) {
            const dxMouse = particle.x - this.mouse.x;
            const dyMouse = particle.y - this.mouse.y;
            const distance = Math.hypot(dxMouse, dyMouse);
            
            if (distance < mouseInfluence && distance > 0) {
                const force = (mouseInfluence - distance) / mouseInfluence;
                particle.vx += (dxMouse / distance) * force * mouseForce;
                particle.vy += (dyMouse / distance) * force * mouseForce;
            }
        }
        
        // Apply friction and update position
        particle.vx *= friction;
        particle.vy *= friction;
        particle.x += particle.vx;
        particle.y += particle.vy;
    }
    
    drawParticle(particle) {
        this.ctx.fillStyle = '#27d1ff';
        this.ctx.shadowColor = 'rgba(39, 209, 255, 0.55)';
        this.ctx.shadowBlur = 10;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    animate() {
        if (!this.running) return;
        
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        this.ctx.clearRect(0, 0, w, h);
        
        for (const particle of this.particles) {
            this.updateParticle(particle);
            this.drawParticle(particle);
        }
        
        this.rafId = requestAnimationFrame(() => this.animate());
    }
}

// ==============================================
// LAZY LOADING & INTERSECTION OBSERVERS
// ==============================================
const LazyLoadController = {
    observers: {},
    
    init() {
        this.initSectionObserver();
        this.initItemObserver();
    },
    
    initSectionObserver() {
        this.observers.section = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('section-visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '100px' });
        
        document.querySelectorAll('.section:not(.hero-section)').forEach(section => {
            section.classList.add('section-lazy');
            this.observers.section.observe(section);
        });
    },
    
    initItemObserver() {
        this.observers.item = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-visible');
                    this.observers.item.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '50px' });
        
        // Apply staggered delays per section
        document.querySelectorAll('.section').forEach(section => {
            const items = section.querySelectorAll('.fade-in-item');
            items.forEach((item, index) => {
                item.style.transitionDelay = `${index * 0.15}s`;
                this.observers.item.observe(item);
            });
        });
    }
};

// ==============================================
// INITIALIZE ON DOM LOADED
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    new ParticleNetwork();
    MouseTracker.init();
    MenuController.init();
    FormController.init();
    ProjectController.init();
    LazyLoadController.init();
});

// Expose menu functions globally for inline HTML onclick handlers
window.openmenu = () => MenuController.open();
window.closemenu = () => MenuController.close();
