class StarParticle {
    constructor(canvas, bounds) {
        this.canvas = canvas;
        this.bounds = bounds;
        this.reset();
    }

    reset() {
        this.originalX = Math.random() * this.bounds.width;
        this.originalY = Math.random() * this.bounds.height;
        
        this.x = this.originalX;
        this.y = this.originalY;
        
        this.driftX = (Math.random() - 0.5) * 0.25;
        this.driftY = (Math.random() - 0.5) * 0.25;
        
        this.size = Math.random() * 2 + 0.5;
        this.baseSize = this.size;
        
        this.speedX = (Math.random() - 0.5) * 0.2;
        this.speedY = (Math.random() - 0.5) * 0.2;
        
        this.brightness = Math.random();
        this.twinkleSpeed = Math.random() * 0.02 + 0.01;
        this.twinklePhase = Math.random() * Math.PI * 2;
        
        const colors = [
            { r: 255, g: 255, b: 255 },
            { r: 200, g: 220, b: 255 },
            { r: 255, g: 240, b: 220 },
            { r: 180, g: 255, b: 255 },
            { r: 255, g: 220, b: 255 }
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = Math.random() * 0.5 + 0.5;
    }

    update(mouse, gravityMode, interactionStrength) {
        this.twinklePhase += this.twinkleSpeed;
        this.brightness = (Math.sin(this.twinklePhase) + 1) / 2;
        
        this.originalX += this.driftX;
        this.originalY += this.driftY;
        
        this.x += this.speedX * 0.1;
        this.y += this.speedY * 0.1;
        
        if (mouse.x && mouse.y) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const maxDistance = 150;
            
            if (distance < maxDistance) {
                const force = (maxDistance - distance) / maxDistance * interactionStrength * 0.5;
                const angle = Math.atan2(dy, dx);
                
                if (gravityMode) {
                    this.x += Math.cos(angle) * force;
                    this.y += Math.sin(angle) * force;
                } else {
                    this.x -= Math.cos(angle) * force;
                    this.y -= Math.sin(angle) * force;
                }
            }
        }
        
        this.x += (this.originalX - this.x) * 0.02;
        this.y += (this.originalY - this.y) * 0.02;
        
        if (this.originalX < 0) this.originalX = this.bounds.width;
        if (this.originalX > this.bounds.width) this.originalX = 0;
        if (this.originalY < 0) this.originalY = this.bounds.height;
        if (this.originalY > this.bounds.height) this.originalY = 0;
        
        this.size = this.baseSize * (0.8 + this.brightness * 0.4);
    }
    
    getRotatedPosition(rotationAngle, centerX, centerY) {
        const cos = Math.cos(rotationAngle);
        const sin = Math.sin(rotationAngle);
        
        const relX = this.x - centerX;
        const relY = this.y - centerY;
        
        return {
            x: centerX + relX * cos - relY * sin,
            y: centerY + relX * sin + relY * cos
        };
    }
}

class StarField {
    constructor() {
        this.canvas = document.getElementById('starCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null };
        this.bounds = { width: window.innerWidth, height: window.innerHeight };
        
        this.settings = {
            particleCount: 200,
            connectDistance: 100,
            interactionStrength: 5,
            gravityMode: true,
            rotationEnabled: true
        };
        
        this.rotationAngle = 0;
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        this.resizeCanvas();
        this.createParticles();
    }

    resizeCanvas() {
        this.bounds.width = window.innerWidth;
        this.bounds.height = window.innerHeight;
        this.canvas.width = this.bounds.width;
        this.canvas.height = this.bounds.height;
    }

    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.settings.particleCount; i++) {
            this.particles.push(new StarParticle(this.canvas, this.bounds));
        }
    }

    drawConnections(rotatedPositions) {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const posI = rotatedPositions[i];
                const posJ = rotatedPositions[j];
                const dx = posI.x - posJ.x;
                const dy = posI.y - posJ.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.settings.connectDistance) {
                    const alpha = (1 - distance / this.settings.connectDistance) * 0.15;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(100, 200, 255, ${alpha})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(posI.x, posI.y);
                    this.ctx.lineTo(posJ.x, posJ.y);
                    this.ctx.stroke();
                }
            }
        }
    }

    drawParticle(particle, pos) {
        const alpha = particle.alpha * (0.5 + particle.brightness * 0.5);
        
        const gradient = this.ctx.createRadialGradient(
            pos.x, pos.y, 0,
            pos.x, pos.y, particle.size * 3
        );
        gradient.addColorStop(0, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${alpha * 0.3})`);
        gradient.addColorStop(1, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, 0)`);
        
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, particle.size * 3, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, particle.size, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${alpha})`;
        this.ctx.fill();
    }

    animate() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.015)';
        this.ctx.fillRect(0, 0, this.bounds.width, this.bounds.height);
        
        if (this.settings.rotationEnabled) {
            this.rotationAngle += 0.00005;
        }
        
        const centerX = this.bounds.width / 2;
        const centerY = this.bounds.height / 2;
        
        const rotatedPositions = this.particles.map(particle => {
            particle.update(
                this.mouse,
                this.settings.gravityMode,
                this.settings.interactionStrength
            );
            return particle.getRotatedPosition(this.rotationAngle, centerX, centerY);
        });
        
        this.drawConnections(rotatedPositions);
        
        this.particles.forEach((particle, index) => {
            this.drawParticle(particle, rotatedPositions[index]);
        });
        
        requestAnimationFrame(() => this.animate());
    }

    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.createParticles();
        });

        this.canvas.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        this.canvas.addEventListener('click', (e) => {
            for (let i = 0; i < 10; i++) {
                const particle = new StarParticle(this.canvas, this.bounds);
                particle.originalX = e.clientX + (Math.random() - 0.5) * 50;
                particle.originalY = e.clientY + (Math.random() - 0.5) * 50;
                particle.x = particle.originalX;
                particle.y = particle.originalY;
                particle.driftX = (Math.random() - 0.5) * 0.25;
                particle.driftY = (Math.random() - 0.5) * 0.25;
                this.particles.push(particle);
            }
            showToast('✨ 新星诞生！');
        });

        document.getElementById('particleCount').addEventListener('input', (e) => {
            this.settings.particleCount = parseInt(e.target.value);
            document.getElementById('particleValue').textContent = `${this.settings.particleCount} 颗`;
            this.createParticles();
        });

        document.getElementById('connectDistance').addEventListener('input', (e) => {
            this.settings.connectDistance = parseInt(e.target.value);
            document.getElementById('distanceValue').textContent = `${this.settings.connectDistance} px`;
        });

        document.getElementById('interactionStrength').addEventListener('input', (e) => {
            this.settings.interactionStrength = parseInt(e.target.value);
            document.getElementById('strengthValue').textContent = this.settings.interactionStrength;
        });

        document.getElementById('toggleGravity').addEventListener('click', () => {
            this.settings.gravityMode = !this.settings.gravityMode;
            const btn = document.getElementById('toggleGravity');
            if (this.settings.gravityMode) {
                btn.innerHTML = '<i class="fas fa-magnet mr-1"></i> 引力模式';
                btn.classList.remove('from-red-500', 'to-orange-500');
                btn.classList.add('from-purple-500', 'to-pink-500');
                showToast('🧲 已切换到引力模式');
            } else {
                btn.innerHTML = '<i class="fas fa-bolt mr-1"></i> 排斥模式';
                btn.classList.remove('from-purple-500', 'to-pink-500');
                btn.classList.add('from-red-500', 'to-orange-500');
                showToast('⚡ 已切换到排斥模式');
            }
        });

        document.getElementById('toggleRotation').addEventListener('click', () => {
            this.settings.rotationEnabled = !this.settings.rotationEnabled;
            const btn = document.getElementById('toggleRotation');
            btn.classList.toggle('active');
            if (this.settings.rotationEnabled) {
                showToast('🔄 星空旋转已开启');
            } else {
                showToast('⏸️ 星空旋转已暂停');
            }
        });

        document.getElementById('resetStars').addEventListener('click', () => {
            this.rotationAngle = 0;
            this.createParticles();
            showToast('🌟 星空已重置！');
        });
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    new StarField();
});
