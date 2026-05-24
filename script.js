document.addEventListener('DOMContentLoaded', () => {
    /* -------------------------------------------------------------
       THEME TOGGLE (DAY/NIGHT MODE) WITH SYSTEM PREFERENCE & STORAGE
       ------------------------------------------------------------- */
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check localStorage or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        body.classList.add('dark-theme');
    } else {
        body.classList.remove('dark-theme');
    }

    // Toggle logic
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-theme');
        const isDark = body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        // Notify particle system of theme change
        if (window.updateParticleColors) {
            window.updateParticleColors(isDark);
        }
    });

    /* -------------------------------------------------------------
       DAYS SINCE COUNTER
       ------------------------------------------------------------- */
    // Anniversary Date: February 14, 2026
    const anniversaryDate = new Date('2026-02-14T00:00:00');

    function updateCountdown() {
        const now = new Date();
        const diff = now - anniversaryDate;

        if (diff < 0) {
            // If the anniversary is in the future
            document.getElementById('days').innerText = "00";
            document.getElementById('hours').innerText = "00";
            document.getElementById('minutes').innerText = "00";
            document.getElementById('seconds').innerText = "00";
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('days').innerText = String(days).padStart(2, '0');
        document.getElementById('hours').innerText = String(hours).padStart(2, '0');
        document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
        document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
    }

    // Run immediately and then every second
    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* -------------------------------------------------------------
       DUAL WORLD CLOCKS (COLOMBIA & SPAIN)
       ------------------------------------------------------------- */
    function updateClocks() {
        const now = new Date();

        // Get times using IANA timezone identifiers to handle DST automatically
        const colString = now.toLocaleString("en-US", { timeZone: "America/Bogota" });
        const espString = now.toLocaleString("en-US", { timeZone: "Europe/Madrid" });

        const colDate = new Date(colString);
        const espDate = new Date(espString);

        // Format and update large digital displays in 12-hour format with premium AM/PM suffix
        function formatDigitalTime(date) {
            let hours = date.getHours();
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            
            hours = hours % 12;
            hours = hours ? hours : 12; // Convert 0 to 12
            
            return `${hours}:${minutes}:${seconds}<span class="am-pm-suffix">${ampm}</span>`;
        }

        document.getElementById('col-time-large').innerHTML = formatDigitalTime(colDate);
        document.getElementById('esp-time-large').innerHTML = formatDigitalTime(espDate);

        // Update timezone name labels dynamically
        const espTZName = isDST(espDate) ? 'CEST (UTC+2)' : 'CET (UTC+1)';
        document.getElementById('col-digital').innerText = 'COT (UTC-5)';
        document.getElementById('esp-digital').innerText = espTZName;

        // Calculate and update time difference dynamically
        const offsetCol = getTimezoneOffset(now, "America/Bogota");
        const offsetEsp = getTimezoneOffset(now, "Europe/Madrid");
        const diffHours = Math.round((offsetEsp - offsetCol) / 60);

        document.getElementById('tz-diff-text').innerText = 
            `España está ${diffHours} horas por delante de Colombia. ¡Cada tic-tac nos une!`;
    }

    // Helper to calculate offset in minutes
    function getTimezoneOffset(date, timeZone) {
        const tz = date.toLocaleString("en-US", { timeZone: timeZone, timeStyle: "long" });
        const parts = date.toLocaleString("en-US", { timeZone: timeZone, timeZoneName: "longOffset" }).split("GMT");
        if (parts.length < 2) return 0;
        const offsetString = parts[1].trim(); // e.g. "-5", "+2", "+1"
        if (!offsetString) return 0;
        
        const sign = offsetString.charAt(0) === '-' ? -1 : 1;
        const timeParts = offsetString.slice(1).split(':');
        const hours = parseInt(timeParts[0], 10);
        const minutes = timeParts[1] ? parseInt(timeParts[1], 10) : 0;
        
        return sign * (hours * 60 + minutes);
    }

    // Quick helper to determine if Spain is in Daylight Saving Time (CEST)
    function isDST(date) {
        const january = new Date(date.getFullYear(), 0, 1).getTimezoneOffset();
        const july = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
        return date.getTimezoneOffset() < Math.max(january, july);
    }

    // Run clocks immediately and every second
    updateClocks();
    setInterval(updateClocks, 1000);

    /* -------------------------------------------------------------
       SCROLL REVEAL (INTERSECTION OBSERVER)
       ------------------------------------------------------------- */
    const fadeElements = document.querySelectorAll('.fade-in');

    const observerOptions = {
        root: null, // viewport
        threshold: 0.1, // trigger when 10% is visible
        rootMargin: '0px 0px -50px 0px' // offset triggers slightly before entering
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop tracking once shown
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => observer.observe(el));

    /* -------------------------------------------------------------
       3D ENVELOPE & LETTER MODAL INTERACTION
       ------------------------------------------------------------- */
    const envelope = document.getElementById('envelope');
    const paperCard = document.getElementById('paper-card');
    const letterOverlay = document.getElementById('letter-overlay');
    const closeLetterBtn = document.getElementById('close-letter');
    const modalBody = document.getElementById('modal-body');

    // Clone the detailed letter content into the modal for accessibility
    modalBody.appendChild(paperCard.firstElementChild.cloneNode(true));

    envelope.addEventListener('click', () => {
        if (!envelope.classList.contains('open')) {
            // Open 3D animation
            envelope.classList.add('open');
            
            // Wait for envelope flap & lift transition, then open modal
            setTimeout(() => {
                letterOverlay.classList.add('active');
            }, 1000);
        }
    });

    function closeLetter() {
        letterOverlay.classList.remove('active');
        // Wait for modal fade-out transition, then close 3D envelope
        setTimeout(() => {
            envelope.classList.remove('open');
        }, 400);
    }

    closeLetterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLetter();
    });

    // Close when clicking outside the modal content
    letterOverlay.addEventListener('click', (e) => {
        if (e.target === letterOverlay) {
            closeLetter();
        }
    });

    /* -------------------------------------------------------------
       HTML5 CANVAS PARTICLE SYSTEM (HEARTS & GLOWS)
       ------------------------------------------------------------- */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    let isDark = body.classList.contains('dark-theme');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 100; // start slightly below
            this.size = Math.random() * 6 + 2;
            this.speedY = Math.random() * 0.6 + 0.2; // slow rising speed
            this.speedX = (Math.random() - 0.5) * 0.4; // gentle drift
            this.opacity = Math.random() * 0.5 + 0.1;
            this.maxOpacity = Math.random() * 0.6 + 0.3;
            this.fadeSpeed = Math.random() * 0.005 + 0.002;
            this.type = Math.random() > 0.85 ? 'heart' : 'circle'; // 15% hearts, 85% soft circles
            this.pulseFactor = Math.random() * 0.02 + 0.01;
            this.pulseAngle = Math.random() * Math.PI;
        }

        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            
            // Subtle opacity pulsing
            this.pulseAngle += this.pulseFactor;
            this.opacity = this.maxOpacity * (0.7 + Math.sin(this.pulseAngle) * 0.3);

            // If particle leaves top or sides of screen, reset it at bottom
            if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20) {
                this.reset();
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            
            // Choose color scheme based on active theme
            if (isDark) {
                // Glowy twilight warm stars & faint pinks
                ctx.shadowBlur = this.size * 1.5;
                if (this.type === 'heart') {
                    ctx.fillStyle = '#ff7da2';
                    ctx.shadowColor = '#ff7da2';
                    this.drawHeart(this.x, this.y, this.size * 1.2);
                } else {
                    ctx.fillStyle = Math.random() > 0.5 ? '#ffe885' : '#e888a7';
                    ctx.shadowColor = ctx.fillStyle;
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else {
                // Soft pink, white and coral pastel flows
                if (this.type === 'heart') {
                    ctx.fillStyle = 'rgba(255, 107, 139, 0.45)';
                    this.drawHeart(this.x, this.y, this.size * 1.2);
                } else {
                    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 182, 193, 0.35)' : 'rgba(254, 219, 226, 0.45)';
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        }

        drawHeart(x, y, size) {
            ctx.beginPath();
            ctx.moveTo(x, y + size / 4);
            ctx.quadraticCurveTo(x, y, x + size / 2, y);
            ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
            ctx.quadraticCurveTo(x + size, y + (size * 2) / 3, x + size / 2, y + size);
            ctx.quadraticCurveTo(x, y + (size * 2) / 3, x, y + size / 3);
            ctx.quadraticCurveTo(x, y, x, y + size / 4);
            ctx.closePath();
            
            // Draw matching left side symmetrical logic or standard double curves
            ctx.beginPath();
            ctx.moveTo(x, y + size / 4);
            // Left curve
            ctx.bezierCurveTo(x - size/2, y - size/2, x - size, y + size/3, x, y + size);
            // Right curve
            ctx.bezierCurveTo(x + size, y + size/3, x + size/2, y - size/2, x, y + size/4);
            ctx.fill();
        }
    }

    // Initialize particles (density based on screen width)
    const particleCount = Math.min(60, Math.floor(window.innerWidth / 20));
    for (let i = 0; i < particleCount; i++) {
        // Start them scattered initially across the screen height
        const p = new Particle();
        p.y = Math.random() * canvas.height;
        particles.push(p);
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    // Start Animation
    animate();

    // Hook theme switching to update particle parameters
    window.updateParticleColors = (darkModeActive) => {
        isDark = darkModeActive;
    };
});
