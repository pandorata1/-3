// ===== Pixel Heart Generator =====
const heartPattern = [
    [0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0],
    [0, 1, 1, 2, 2, 1, 0, 1, 2, 2, 1, 1, 0],
    [1, 1, 3, 2, 2, 2, 1, 2, 2, 2, 2, 1, 1],
    [1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0],
    [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0],
    [0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 2, 2, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
];

const pixelClasses = ['empty', 'border', 'fill', 'highlight'];

// ===== Create Pixel Heart =====
function createPixelHeart() {
    const container = document.getElementById('heartContainer');
    const cols = heartPattern[0].length;

    container.style.gridTemplateColumns = `repeat(${cols}, var(--pixel-size))`;

    let pixelIndex = 0;
    heartPattern.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
            const pixel = document.createElement('div');
            pixel.className = `pixel ${pixelClasses[cell]}`;
            pixel.dataset.row = rowIndex;
            pixel.dataset.col = colIndex;
            pixel.dataset.type = cell; // Store original type for wave effect

            // Staggered animation delay for entrance
            const delay = (rowIndex + colIndex) * 0.03;
            pixel.style.animationDelay = `${delay}s, ${delay + 1}s`;

            if (cell !== 0) {
                pixel.addEventListener('click', createSparkle);
                pixel.addEventListener('mouseenter', () => {
                    pixel.style.transform = 'scale(1.3)';
                    pixel.style.zIndex = '100';
                });
                pixel.addEventListener('mouseleave', () => {
                    pixel.style.transform = 'scale(1)';
                    pixel.style.zIndex = '1';
                });
            }

            container.appendChild(pixel);
            pixelIndex++;
        });
    });

    // Add click explosion effect to heart container
    container.addEventListener('click', createHeartExplosion);

    // Start the color wave effect (synced with heartbeat)
    startColorWaveEffect();
}

// ===== Color Wave Effect - Ripple from left to right on each heartbeat =====
function startColorWaveEffect() {
    const container = document.getElementById('heartContainer');
    const pixels = container.querySelectorAll('.pixel');
    const cols = heartPattern[0].length;

    // Wave color palette - beautiful gradient colors
    const waveColors = [
        { fill: '#ff6b9d', light: '#ff8fb3', dark: '#e84a7f' },  // Pink (original)
        { fill: '#ff4757', light: '#ff6b81', dark: '#ee3b4b' },  // Red
        { fill: '#ffa502', light: '#ffbe4d', dark: '#e89400' },  // Orange
        { fill: '#ffdd59', light: '#ffeb8c', dark: '#ecc840' },  // Yellow
        { fill: '#7bed9f', light: '#a8f4c0', dark: '#5ed688' },  // Light Green
        { fill: '#1e90ff', light: '#4da6ff', dark: '#1878d4' },  // Blue
        { fill: '#a55eea', light: '#c490f0', dark: '#8e44d4' },  // Purple
        { fill: '#ff6b9d', light: '#ff8fb3', dark: '#e84a7f' },  // Back to Pink
    ];

    let waveIndex = 0;

    function triggerWave() {
        const currentColor = waveColors[waveIndex % waveColors.length];
        const nextColor = waveColors[(waveIndex + 1) % waveColors.length];

        // Animate each column with delay (left to right wave)
        for (let col = 0; col < cols; col++) {
            setTimeout(() => {
                pixels.forEach(pixel => {
                    const pixelCol = parseInt(pixel.dataset.col);
                    const pixelType = parseInt(pixel.dataset.type);

                    if (pixelCol === col && (pixelType === 2 || pixelType === 3)) {
                        // Apply wave color with glow effect
                        applyWaveColor(pixel, pixelType, currentColor, nextColor);
                    }
                });
            }, col * 50); // 50ms delay between columns
        }

        waveIndex++;
    }

    function applyWaveColor(pixel, type, currentColor, nextColor) {
        // Add wave class for extra glow
        pixel.classList.add('wave-active');

        if (type === 2) { // Fill pixels
            pixel.style.background = `linear-gradient(135deg, ${currentColor.light}, ${currentColor.fill}, ${currentColor.dark})`;
            pixel.style.boxShadow = `
                inset 3px 3px 6px rgba(255, 255, 255, 0.5),
                inset -3px -3px 6px rgba(0, 0, 0, 0.2),
                0 0 20px ${currentColor.fill},
                0 0 40px ${currentColor.fill}
            `;
        } else if (type === 3) { // Highlight pixels
            pixel.style.background = `linear-gradient(135deg, #ffffff, ${currentColor.light})`;
            pixel.style.boxShadow = `
                inset 2px 2px 4px rgba(255, 255, 255, 0.9),
                0 0 25px rgba(255, 255, 255, 0.8),
                0 0 35px ${currentColor.light}
            `;
        }

        // Scale up slightly during wave
        pixel.style.transform = 'scale(1.15)';

        // Return to normal after wave passes
        setTimeout(() => {
            pixel.classList.remove('wave-active');
            pixel.style.transform = 'scale(1)';

            // Transition to next color
            if (type === 2) {
                pixel.style.background = `linear-gradient(135deg, ${nextColor.light}, ${nextColor.fill}, ${nextColor.dark})`;
                pixel.style.boxShadow = `
                    inset 3px 3px 6px rgba(255, 255, 255, 0.4),
                    inset -3px -3px 6px rgba(0, 0, 0, 0.2),
                    0 0 8px ${nextColor.fill}
                `;
            } else if (type === 3) {
                pixel.style.background = `linear-gradient(135deg, #ffffff, ${nextColor.light})`;
                pixel.style.boxShadow = `
                    inset 2px 2px 4px rgba(255, 255, 255, 0.8),
                    0 0 15px rgba(255, 255, 255, 0.5)
                `;
            }
        }, 300);
    }

    // Sync with heartbeat animation (1.5s cycle, trigger at beat moments)
    // First beat at 15% (225ms), second beat at 45% (675ms)
    function heartbeatCycle() {
        // First beat - trigger wave
        setTimeout(() => {
            triggerWave();
        }, 225);

        // Loop every 1.5s (heartbeat duration)
        setTimeout(heartbeatCycle, 1500);
    }

    // Start after initial entrance animation
    setTimeout(() => {
        heartbeatCycle();
    }, 2000);
}

// ===== Sparkle Effect =====
function createSparkle(event) {
    event.stopPropagation();

    const colors = ['#ff6b9d', '#ffd700', '#ffffff', '#003366', '#ff8fb3'];

    for (let i = 0; i < 8; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.left = (event.clientX + (Math.random() - 0.5) * 60) + 'px';
        sparkle.style.top = (event.clientY + (Math.random() - 0.5) * 60) + 'px';
        sparkle.style.animationDelay = `${i * 0.05}s`;
        sparkle.style.background = colors[Math.floor(Math.random() * colors.length)];
        sparkle.style.width = (Math.random() * 8 + 4) + 'px';
        sparkle.style.height = sparkle.style.width;
        document.body.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), 1000);
    }
}

// ===== Heart Explosion Effect =====
function createHeartExplosion(event) {
    const container = document.getElementById('particles');
    const heartEmojis = ['❤', '💖', '💗', '💓', '💕', '💘', '💝', '💞', '✨', '⭐', '🌟'];
    const colors = ['#ff6b9d', '#ffd700', '#ff8fb3', '#003366', '#ffffff', '#e84a7f', '#00cec9', '#a55eea'];

    // Get heart center position
    const heartRect = document.getElementById('heartContainer').getBoundingClientRect();
    const centerX = heartRect.left + heartRect.width / 2;
    const centerY = heartRect.top + heartRect.height / 2;

    // Create pixel wave spreading to both sides
    createPixelWave(container, centerX, centerY, colors, heartEmojis);

    // Also create the original explosion for extra effect
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        if (Math.random() > 0.5) {
            particle.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
            particle.style.fontSize = (Math.random() * 20 + 10) + 'px';
        } else {
            particle.style.width = (Math.random() * 10 + 5) + 'px';
            particle.style.height = particle.style.width;
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        }

        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';

        container.appendChild(particle);

        const angle = (Math.PI * 2 / 20) * i;
        const velocity = Math.random() * 150 + 80;
        const targetX = Math.cos(angle) * velocity;
        const targetY = Math.sin(angle) * velocity;

        particle.animate([
            { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
            { transform: `translate(${targetX}px, ${targetY}px) scale(0) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: 1000 + Math.random() * 500,
            easing: 'cubic-bezier(0, 0.5, 0.5, 1)'
        });

        setTimeout(() => particle.remove(), 1500);
    }
}

// ===== Pixel Wave Effect - Spreads to Both Sides =====
function createPixelWave(container, centerX, centerY, colors, heartEmojis) {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    // Number of wave layers
    const waveCount = 5;
    // Pixels per wave
    const pixelsPerWave = 40;

    for (let wave = 0; wave < waveCount; wave++) {
        setTimeout(() => {
            // Create pixels spreading horizontally to both sides
            for (let i = 0; i < pixelsPerWave; i++) {
                const pixel = document.createElement('div');
                pixel.className = 'wave-pixel';

                // Alternate between emoji and square pixels
                const useEmoji = Math.random() > 0.6;
                if (useEmoji) {
                    pixel.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
                    pixel.style.fontSize = (Math.random() * 18 + 10) + 'px';
                } else {
                    const size = Math.random() * 12 + 6;
                    pixel.style.width = size + 'px';
                    pixel.style.height = size + 'px';
                    pixel.style.background = colors[Math.floor(Math.random() * colors.length)];
                    pixel.style.boxShadow = `0 0 ${size}px ${colors[Math.floor(Math.random() * colors.length)]}`;
                }

                // Start position (center of heart)
                pixel.style.left = centerX + 'px';
                pixel.style.top = centerY + 'px';
                pixel.style.position = 'fixed';
                pixel.style.pointerEvents = 'none';
                pixel.style.zIndex = '1000';

                container.appendChild(pixel);

                // Calculate target position - spread to both sides
                const goLeft = i < pixelsPerWave / 2;
                const progress = (i % (pixelsPerWave / 2)) / (pixelsPerWave / 2);

                // Horizontal spread
                const spreadX = goLeft
                    ? -(Math.random() * (centerX + 100) + 50)
                    : (Math.random() * (screenWidth - centerX + 100) + 50);

                // Vertical variation (wave pattern)
                const waveAmplitude = 150 + wave * 30;
                const spreadY = (Math.random() - 0.5) * waveAmplitude * 2 +
                    Math.sin(progress * Math.PI * 3) * waveAmplitude * 0.5;

                // Animation duration varies by wave
                const duration = 1200 + wave * 200 + Math.random() * 400;

                // Animate the pixel
                pixel.animate([
                    {
                        transform: 'translate(-50%, -50%) scale(0) rotate(0deg)',
                        opacity: 0
                    },
                    {
                        transform: 'translate(-50%, -50%) scale(1.5) rotate(180deg)',
                        opacity: 1,
                        offset: 0.2
                    },
                    {
                        transform: `translate(calc(-50% + ${spreadX}px), calc(-50% + ${spreadY}px)) scale(0.5) rotate(${360 + Math.random() * 360}deg)`,
                        opacity: 0
                    }
                ], {
                    duration: duration,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                });

                setTimeout(() => pixel.remove(), duration);
            }

            // Add horizontal line wave effect
            createHorizontalWaveLine(container, centerX, centerY, wave, colors);

        }, wave * 150); // Stagger each wave
    }
}

// ===== Horizontal Wave Line Effect =====
function createHorizontalWaveLine(container, centerX, centerY, waveIndex, colors) {
    const screenWidth = window.innerWidth;
    const linePixelCount = 30;

    // Create left-going wave line
    for (let i = 0; i < linePixelCount; i++) {
        setTimeout(() => {
            const pixel = document.createElement('div');
            pixel.className = 'wave-line-pixel';

            const size = Math.random() * 8 + 4;
            pixel.style.width = size + 'px';
            pixel.style.height = size + 'px';
            pixel.style.background = colors[Math.floor(Math.random() * colors.length)];
            pixel.style.position = 'fixed';
            pixel.style.left = centerX + 'px';
            pixel.style.top = (centerY + (Math.random() - 0.5) * 40) + 'px';
            pixel.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            pixel.style.pointerEvents = 'none';
            pixel.style.zIndex = '999';
            pixel.style.boxShadow = `0 0 ${size * 2}px ${colors[Math.floor(Math.random() * colors.length)]}`;

            container.appendChild(pixel);

            // Move to left edge
            const targetX = -(centerX + 50);
            const waveY = Math.sin((i / linePixelCount) * Math.PI * 4) * (30 + waveIndex * 10);

            pixel.animate([
                { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                { transform: `translate(calc(-50% + ${targetX}px), calc(-50% + ${waveY}px)) scale(0.3)`, opacity: 0 }
            ], {
                duration: 800 + waveIndex * 100,
                easing: 'ease-out'
            });

            setTimeout(() => pixel.remove(), 1000);
        }, i * 15);
    }

    // Create right-going wave line
    for (let i = 0; i < linePixelCount; i++) {
        setTimeout(() => {
            const pixel = document.createElement('div');
            pixel.className = 'wave-line-pixel';

            const size = Math.random() * 8 + 4;
            pixel.style.width = size + 'px';
            pixel.style.height = size + 'px';
            pixel.style.background = colors[Math.floor(Math.random() * colors.length)];
            pixel.style.position = 'fixed';
            pixel.style.left = centerX + 'px';
            pixel.style.top = (centerY + (Math.random() - 0.5) * 40) + 'px';
            pixel.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            pixel.style.pointerEvents = 'none';
            pixel.style.zIndex = '999';
            pixel.style.boxShadow = `0 0 ${size * 2}px ${colors[Math.floor(Math.random() * colors.length)]}`;

            container.appendChild(pixel);

            // Move to right edge
            const targetX = screenWidth - centerX + 50;
            const waveY = Math.sin((i / linePixelCount) * Math.PI * 4) * (30 + waveIndex * 10);

            pixel.animate([
                { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                { transform: `translate(calc(-50% + ${targetX}px), calc(-50% + ${waveY}px)) scale(0.3)`, opacity: 0 }
            ], {
                duration: 800 + waveIndex * 100,
                easing: 'ease-out'
            });

            setTimeout(() => pixel.remove(), 1000);
        }, i * 15);
    }
}

// ===== Create Stars Background =====
function createStars() {
    const container = document.getElementById('stars');
    const starCount = 100;

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDuration = (Math.random() * 3 + 2) + 's';
        star.style.animationDelay = Math.random() * 3 + 's';
        star.style.width = (Math.random() * 3 + 1) + 'px';
        star.style.height = star.style.width;

        container.appendChild(star);
    }
}

// ===== Floating Pixels =====
function createFloatingPixels() {
    const container = document.getElementById('floatingPixels');
    const pixelCount = 20;

    for (let i = 0; i < pixelCount; i++) {
        const pixel = document.createElement('div');
        pixel.className = 'floating-pixel';
        pixel.style.left = Math.random() * 100 + '%';
        pixel.style.animationDuration = (Math.random() * 10 + 8) + 's';
        pixel.style.animationDelay = (Math.random() * 10) + 's';
        pixel.style.width = (Math.random() * 6 + 3) + 'px';
        pixel.style.height = pixel.style.width;

        const colors = ['#003366', '#004488', '#0055aa', '#ff6b9d', '#ff8fb3', '#ffd700'];
        pixel.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

        container.appendChild(pixel);
    }
}

// ===== Falling Hearts =====
function createFallingHearts() {
    const container = document.getElementById('fallingHearts');

    const heartColors = [
        '#ff6b9d', '#ff4757', '#ff6b81', '#ff7f50', '#ffa502', '#ffdd59',
        '#7bed9f', '#2ed573', '#1e90ff', '#5352ed', '#a55eea', '#fd79a8',
        '#e84393', '#00cec9', '#81ecec', '#fab1a0', '#ffeaa7', '#dfe6e9'
    ];

    const heartSymbols = ['❤', '💖', '💗', '💓', '💕', '💘', '💝', '💞', '♥', '🤍', '🩷', '🩵', '💜', '🧡', '💛', '💚', '💙'];
    const swingClasses = ['', 'swing-left', 'swing-right'];

    function createSingleHeart() {
        const heart = document.createElement('div');
        heart.className = 'falling-heart';
        heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        heart.style.color = heartColors[Math.floor(Math.random() * heartColors.length)];
        heart.style.left = Math.random() * 100 + '%';

        const size = Math.random() * 16 + 12;
        heart.style.fontSize = size + 'px';

        const duration = Math.random() * 6 + 5;
        heart.style.animationDuration = duration + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';

        const swingClass = swingClasses[Math.floor(Math.random() * swingClasses.length)];
        if (swingClass) heart.classList.add(swingClass);

        container.appendChild(heart);
        setTimeout(() => heart.remove(), (duration + 3) * 1000);
    }

    // Initial batch
    for (let i = 0; i < 12; i++) {
        setTimeout(() => createSingleHeart(), i * 250);
    }

    // Continuous creation
    setInterval(() => createSingleHeart(), 500);

    // Occasional burst
    setInterval(() => {
        for (let i = 0; i < 4; i++) {
            setTimeout(() => createSingleHeart(), i * 80);
        }
    }, 6000);
}

// ===== Animate Love Message =====
function animateLoveMessage() {
    const words = document.querySelectorAll('.word');

    words.forEach((word, index) => {
        const delay = word.dataset.delay || index * 400;
        word.style.animationDelay = `${delay}ms`;

        // Add underline animation delay
        word.style.setProperty('--underline-delay', `${parseInt(delay) + 600}ms`);
    });
}

// ===== Color Theme Changer =====
function addColorChangeFeature() {
    const container = document.getElementById('heartContainer');
    let colorIndex = 0;
    const colorSchemes = [
        { fill: '#ff6b9d', fillLight: '#ff8fb3', fillDark: '#e84a7f', accent: '#ffd700' },
        { fill: '#6b9dff', fillLight: '#8fb3ff', fillDark: '#4a7fe8', accent: '#00ffff' },
        { fill: '#9dff6b', fillLight: '#b3ff8f', fillDark: '#7fe84a', accent: '#ffff00' },
        { fill: '#ff9d6b', fillLight: '#ffb38f', fillDark: '#e87f4a', accent: '#ff6b6b' },
        { fill: '#9d6bff', fillLight: '#b38fff', fillDark: '#7f4ae8', accent: '#ff6bff' },
        { fill: '#ff6bff', fillLight: '#ff8fff', fillDark: '#e84ae8', accent: '#6bffff' },
    ];

    container.addEventListener('dblclick', () => {
        colorIndex = (colorIndex + 1) % colorSchemes.length;
        const scheme = colorSchemes[colorIndex];

        document.documentElement.style.setProperty('--heart-fill', scheme.fill);
        document.documentElement.style.setProperty('--heart-fill-light', scheme.fillLight);
        document.documentElement.style.setProperty('--heart-fill-dark', scheme.fillDark);
        document.documentElement.style.setProperty('--accent-color', scheme.accent);

        // Flash effect
        container.style.filter = 'brightness(2)';
        setTimeout(() => {
            container.style.filter = '';
        }, 200);
    });
}

// ===== Parallax Effect on Mouse Move =====
function addParallaxEffect() {
    const container = document.querySelector('.container');
    const heartWrapper = document.querySelector('.heart-wrapper');

    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;

        heartWrapper.style.transform = `translateX(${x * 0.5}px) translateY(${y * 0.5}px)`;
    });
}

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    createStars();
    createPixelHeart();
    createFloatingPixels();
    createFallingHearts();
    animateLoveMessage();
    addColorChangeFeature();
    addParallaxEffect();

    console.log('💙 FROM MY HEART WITH LOVE 💙');
    console.log('✨ Double-click heart to change colors');
    console.log('✨ Click heart for explosion effect');
    console.log('✨ Click pixels for sparkles');
});

// ===== Resize Handler =====
window.addEventListener('resize', () => {
    // Adjust pixel size based on screen
    const root = document.documentElement;
    if (window.innerWidth < 480) {
        root.style.setProperty('--pixel-size', '14px');
    } else if (window.innerWidth < 768) {
        root.style.setProperty('--pixel-size', '20px');
    } else {
        root.style.setProperty('--pixel-size', '28px');
    }
});
