class StarParticle {
    constructor(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 0.5;
        this.baseRadius = this.radius;
        this.brightness = Math.random();
        this.twinkleSpeed = Math.random() * 0.02 + 0.01;
        this.twinklePhase = Math.random() * Math.PI * 2;
    }

    update(time) {
        this.twinklePhase += this.twinkleSpeed;
        this.brightness = 0.5 + 0.5 * Math.sin(this.twinklePhase);
        this.radius = this.baseRadius * (0.8 + 0.4 * this.brightness);

        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = 150;

        if (distance < maxDistance && mouseX !== null) {
            const force = (maxDistance - distance) / maxDistance * gravityStrength * 0.01;
            if (isRepulsionMode) {
                this.vx -= dx / distance * force;
                this.vy -= dy / distance * force;
            } else {
                this.vx += dx / distance * force;
                this.vy += dy / distance * force;
            }
        }

        this.vx *= 0.98;
        this.vy *= 0.98;

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const angle = Math.atan2(this.y - centerY, this.x - centerX);
        const rotationForce = rotationSpeed * 0.0001;
        this.vx += -Math.sin(angle) * rotationForce;
        this.vy += Math.cos(angle) * rotationForce;

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        this.x += Math.sin(time * 0.0001 + this.twinklePhase) * 0.1;
        this.y += Math.cos(time * 0.0001 + this.twinklePhase) * 0.1;
    }

    draw(ctx) {
        const alpha = 0.4 + 0.6 * this.brightness;
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius * 3
        );
        gradient.addColorStop(0, `rgba(180, 210, 255, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(120, 160, 255, ${alpha * 0.5})`);
        gradient.addColorStop(1, 'rgba(100, 150, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.fill();
    }
}

const canvas = document.getElementById('starCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouseX = null;
let mouseY = null;
let isPaused = false;
let time = 0;
let connectionDistance = 100;
let gravityStrength = 50;
let rotationSpeed = 20;
let isRepulsionMode = false;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function initParticles(count) {
    particles = [];
    for (let i = 0; i < count; i++) {
        particles.push(new StarParticle());
    }
}

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                const alpha = (1 - distance / connectionDistance) * 0.3;
                const brightness = (particles[i].brightness + particles[j].brightness) / 2;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(100, 150, 255, ${alpha * brightness})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

function animate() {
    if (!isPaused) {
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        time++;

        particles.forEach(p => p.update(time));
        drawConnections();
        particles.forEach(p => p.draw(ctx));
    }
    requestAnimationFrame(animate);
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

window.addEventListener('resize', resizeCanvas);

canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener('mouseleave', () => {
    mouseX = null;
    mouseY = null;
});

canvas.addEventListener('click', (e) => {
    for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 30;
        particles.push(new StarParticle(
            e.clientX + Math.cos(angle) * distance,
            e.clientY + Math.sin(angle) * distance
        ));
    }
    showToast('✨ 新星已诞生！');
});

document.getElementById('particleCount').addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    document.getElementById('particleCountValue').textContent = value;
    initParticles(value);
});

document.getElementById('connectionDistance').addEventListener('input', (e) => {
    connectionDistance = parseInt(e.target.value);
    document.getElementById('connectionDistanceValue').textContent = connectionDistance;
});

document.getElementById('gravityStrength').addEventListener('input', (e) => {
    gravityStrength = parseInt(e.target.value);
    document.getElementById('gravityStrengthValue').textContent = gravityStrength;
});

document.getElementById('rotationSpeed').addEventListener('input', (e) => {
    rotationSpeed = parseInt(e.target.value);
    document.getElementById('rotationSpeedValue').textContent = rotationSpeed;
});

document.getElementById('resetBtn').addEventListener('click', () => {
    initParticles(200);
    document.getElementById('particleCount').value = 200;
    document.getElementById('particleCountValue').textContent = 200;
    showToast('🔄 星空已重置！');
});

document.getElementById('pauseBtn').addEventListener('click', () => {
    isPaused = !isPaused;
    const btn = document.getElementById('pauseBtn');
    if (isPaused) {
        btn.innerHTML = '<i class="fas fa-play"></i> 播放';
        showToast('⏸️ 已暂停');
    } else {
        btn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        showToast('▶️ 继续播放');
    }
});

document.getElementById('screenshotBtn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'starfield-' + Date.now() + '.png';
    link.href = canvas.toDataURL();
    link.click();
    showToast('📷 截图已保存！');
});

document.getElementById('modeBtn').addEventListener('click', () => {
    isRepulsionMode = !isRepulsionMode;
    const btn = document.getElementById('modeBtn');
    if (isRepulsionMode) {
        btn.innerHTML = '<i class="fas fa-expand-arrows-alt"></i> 斥力模式';
        showToast('🔄 已切换为斥力模式');
    } else {
        btn.innerHTML = '<i class="fas fa-magnet"></i> 引力模式';
        showToast('🔄 已切换为引力模式');
    }
});

resizeCanvas();
initParticles(200);
animate();