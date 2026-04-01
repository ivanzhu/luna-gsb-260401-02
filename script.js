const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let mouse = { x: null, y: null, radius: 150 };
let interactionMode = 'gravity';
let showTrails = false;
let globalRotation = 0;

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.baseX = this.x;
        this.baseY = this.y;
        this.originalBaseX = this.baseX;
        this.originalBaseY = this.baseY;
        this.size = Math.random() * 2 + 0.5;
        this.baseSize = this.size;
        this.color = `hsl(${200 + Math.random() * 80}, 70%, ${50 + Math.random() * 40}%)`;
        this.twinkleSpeed = Math.random() * 0.05 + 0.01;
        this.twinkleOffset = Math.random() * Math.PI * 2;
        this.velocityX = (Math.random() - 0.5) * 0.3;
        this.velocityY = (Math.random() - 0.5) * 0.3;
    }

    draw(time) {
        const twinkle = Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.5 + 0.5;
        const currentSize = this.baseSize * (0.5 + twinkle * 1.5);
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentSize, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        if (twinkle > 0.7) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, currentSize * 2, 0, Math.PI * 2);
            const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, currentSize * 2);
            glow.addColorStop(0, this.color);
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fill();
        }
    }

    update(time) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = mouse.radius;

        if (distance < maxDistance && mouse.x !== null) {
            const force = (maxDistance - distance) / maxDistance;
            const directionX = dx / distance;
            const directionY = dy / distance;

            if (interactionMode === 'gravity') {
                this.x += directionX * force * 2;
                this.y += directionY * force * 2;
            } else {
                this.x -= directionX * force * 3;
                this.y -= directionY * force * 3;
            }
        }

        const originDx = this.baseX - this.x;
        const originDy = this.baseY - this.y;
        this.x += originDx * 0.02;
        this.y += originDy * 0.02;

        this.x += this.velocityX;
        this.y += this.velocityY;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }
}

function init() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    particles = [];
    const particleCount = Math.floor((width * height) / 8000);
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 120) {
                const opacity = 1 - (distance / 120);
                ctx.beginPath();
                ctx.strokeStyle = `rgba(150, 180, 255, ${opacity * 0.4})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animate(time) {
    if (showTrails) {
        ctx.fillStyle = 'rgba(10, 15, 30, 0.1)';
    } else {
        ctx.fillStyle = 'rgba(10, 15, 30, 1)';
    }
    ctx.fillRect(0, 0, width, height);

    globalRotation += 0.0003;
    const centerX = width / 2;
    const centerY = height / 2;

    for (const particle of particles) {
        const dx = particle.originalBaseX - centerX;
        const dy = particle.originalBaseY - centerY;
        particle.baseX = centerX + dx * Math.cos(globalRotation) - dy * Math.sin(globalRotation);
        particle.baseY = centerY + dx * Math.sin(globalRotation) + dy * Math.cos(globalRotation);

        particle.update(time);
        particle.draw(time);
    }
    connectParticles();

    requestAnimationFrame(animate);
}

let toastInstance;

function initToast() {
    const toastEl = document.getElementById('toast');
    toastInstance = new bootstrap.Toast(toastEl, {
        delay: 2500
    });
}

function showToast(message) {
    const toastMessage = document.getElementById('toast-message');
    toastMessage.textContent = message;
    toastInstance.show();
}

canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

canvas.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

document.getElementById('btn-gravity').addEventListener('click', () => {
    interactionMode = 'gravity';
    showToast('已切换到引力模式 ✨');
});

document.getElementById('btn-repulsion').addEventListener('click', () => {
    interactionMode = 'repulsion';
    showToast('已切换到排斥模式 ⚡');
});

document.getElementById('btn-trail').addEventListener('click', () => {
    showTrails = !showTrails;
    showToast(showTrails ? '已开启轨迹效果 🌌' : '已关闭轨迹效果');
});

document.getElementById('btn-reset').addEventListener('click', () => {
    init();
    showToast('星空已重置 🌟');
});

window.addEventListener('resize', () => {
    init();
});

document.addEventListener('DOMContentLoaded', () => {
    initToast();
    init();
    animate(0);
});
