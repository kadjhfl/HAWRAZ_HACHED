
"use strict";

(() => {
    const canvas = document.getElementById("visual");

    if (!canvas) {
        console.error("HAWRAZ: Visual canvas not found.");
        return;
    }

    const ctx = canvas.getContext("2d", { alpha: false });

    let running = false;
    let frameId = null;
    let startTime = 0;
    let lastFrame = 0;

    const INTRO_DURATION = 2500;
    const TOTAL_DURATION = 18000;

    const COLORS = {
        red: "#a52b2b",
        darkRed: "#581818",
        white: "#dedede",
        grey: "#858585",
        black: "#080808"
    };

    const random = (min, max) =>
        min + Math.random() * (max - min);

    const wait = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);

        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    resize();

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // پس‌زمینه صنعتی
    function background() {
        ctx.fillStyle = COLORS.black;
        ctx.fillRect(0, 0, W(), H());

        const gradient = ctx.createRadialGradient(
            W() / 2,
            H() / 2,
            10,
            W() / 2,
            H() / 2,
            Math.max(W(), H()) * 0.8
        );

        gradient.addColorStop(0, "#242424");
        gradient.addColorStop(1, "#050505");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, W(), H());
    }

    // افتتاحیه خطوط قرمز و طوسی
    function openingLines(elapsed) {
        background();

        const progress = Math.min(elapsed / INTRO_DURATION, 1);
        const travel = W() * 1.4;

        for (let i = 0; i < 9; i++) {
            const y = H() * (0.12 + i * 0.095);
            const offset = (elapsed * (0.45 + i * 0.055)) % travel;
            const width = random(90, W() * 0.42);
            const x = offset - width;

            ctx.fillStyle = i % 2 === 0
                ? "rgba(165,43,43,0.72)"
                : "rgba(190,190,190,0.48)";

            ctx.fillRect(x, y, width, random(2, 6));
        }

        ctx.fillStyle = "rgba(220,220,220,0.08)";

        for (let y = 0; y < H(); y += 5) {
            ctx.fillRect(0, y, W(), 1);
        }

        ctx.fillStyle = `rgba(0,0,0,${progress * 0.18})`;
        ctx.fillRect(0, 0, W(), H());
    }

    // خطوط اسکن
    function scanlines() {
        ctx.fillStyle = "rgba(220,220,220,0.10)";

        for (let y = 0; y < H(); y += 3) {
            ctx.fillRect(0, y, W(), 1);
        }
    }

    // شبکه صنعتی
    function industrialGrid() {
        ctx.strokeStyle = "rgba(180,180,180,0.12)";
        ctx.lineWidth = 1;

        const spacing = 45;

        for (let x = 0; x < W(); x += spacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H());
            ctx.stroke();
        }

        for (let y = 0; y < H(); y += spacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W(), y);
            ctx.stroke();
        }
    }

    // بلوک‌های گلیچ
    function glitchBlocks() {
        for (let i = 0; i < 35; i++) {
            const x = random(0, W());
            const y = random(0, H());
            const width = random(15, W() * 0.35);
            const height = random(2, 20);

            ctx.fillStyle = Math.random() > 0.5
                ? "rgba(165,43,43,0.65)"
                : "rgba(210,210,210,0.35)";

            ctx.fillRect(x, y, width, height);
        }
    }

    // پارگی افقی
    function horizontalTear() {
        for (let i = 0; i < 12; i++) {
            const y = random(0, H());
            const height = random(3, 15);
            const offset = random(-35, 35);

            ctx.fillStyle = "rgba(210,210,210,0.30)";
            ctx.fillRect(offset, y, W(), height);
        }
    }

    // جداسازی رنگ
    function rgbSplit() {
        const centerX = W() / 2;
        const centerY = H() / 2;

        ctx.textAlign = "center";
        ctx.font = "bold 28px Consolas";

        ctx.fillStyle = "rgba(165,43,43,0.65)";
        ctx.fillText("HAWRAZ CYBER LAB", centerX - 4, centerY);

        ctx.fillStyle = "rgba(220,220,220,0.65)";
        ctx.fillText("HAWRAZ CYBER LAB", centerX + 4, centerY);
    }

    // نویز معمولی
    function noise() {
        for (let i = 0; i < 240; i++) {
            const x = random(0, W());
            const y = random(0, H());
            const size = random(1, 3);

            ctx.fillStyle = Math.random() > 0.5
                ? "rgba(255,255,255,0.25)"
                : "rgba(120,120,120,0.25)";

            ctx.fillRect(x, y, size, size);
        }
    }

    // پنل هشدار نمایشی
    function warningPanel() {
        const panelWidth = Math.min(390, W() - 40);
        const panelHeight = 105;

        const x = (W() - panelWidth) / 2;
        const y = H() * 0.65;

        ctx.fillStyle = "rgba(55,10,10,0.88)";
        ctx.fillRect(x, y, panelWidth, panelHeight);

        ctx.strokeStyle = COLORS.red;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, panelWidth, panelHeight);

        ctx.textAlign = "center";
        ctx.fillStyle = COLORS.white;
        ctx.font = "bold 17px Consolas";

        ctx.fillText(
            "VISUAL SYSTEM WARNING",
            W() / 2,
            y + 39
        );

        ctx.font = "12px Consolas";
        ctx.fillStyle = "#d28b8b";

        ctx.fillText(
            "SIMULATION ONLY",
            W() / 2,
            y + 68
        );
    }

    // نشانگرهای گوشه
    function cornerMarkers() {
        const size = 28;
        const margin = 24;

        ctx.strokeStyle = "rgba(220,220,220,0.65)";
        ctx.lineWidth = 2;

        const corners = [
            [margin, margin, 1, 1],
            [W() - margin, margin, -1, 1],
            [margin, H() - margin, 1, -1],
            [W() - margin, H() - margin, -1, -1]
        ];

        for (const [x, y, dx, dy] of corners) {
            ctx.beginPath();
            ctx.moveTo(x + dx * size, y);
            ctx.lineTo(x, y);
            ctx.lineTo(x, y + dy * size);
            ctx.stroke();
        }
    }

    // برفک شدید تمام صفحه
    function heavyStatic(elapsed) {
        const intensity = 0.75 + Math.sin(elapsed / 170) * 0.15;

        ctx.fillStyle = `rgba(180,180,180,${0.09 * intensity})`;
        ctx.fillRect(0, 0, W(), H());

        for (let i = 0; i < 1100; i++) {
            const x = random(0, W());
            const y = random(0, H());
            const size = random(1, 3.5);
            const alpha = random(0.08, 0.48) * intensity;

            ctx.fillStyle = Math.random() > 0.5
                ? `rgba(255,255,255,${alpha})`
                : `rgba(30,30,30,${alpha})`;

            ctx.fillRect(x, y, size, size);
        }

        for (let i = 0; i < 9; i++) {
            const y = random(0, H());
            const height = random(2, 9);
            const offset = random(-22, 22);

            ctx.fillStyle = Math.random() > 0.5
                ? "rgba(210,210,210,0.22)"
                : "rgba(165,43,43,0.22)";

            ctx.fillRect(offset, y, W(), height);
        }

        ctx.fillStyle = "rgba(220,220,220,0.09)";

        for (let y = 0; y < H(); y += 4) {
            ctx.fillRect(0, y, W(), 1);
        }
    }

    // اختلال عمودی
    function verticalInterference() {
        for (let i = 0; i < 7; i++) {
            const x = random(0, W());
            const width = random(2, 12);

            ctx.fillStyle = Math.random() > 0.5
                ? "rgba(165,43,43,0.28)"
                : "rgba(210,210,210,0.20)";

            ctx.fillRect(x, 0, width, H());
        }
    }

    // نوارهای نویزی متحرک
    function signalDistortion(elapsed) {
        const y = (elapsed * 0.35) % H();

        ctx.fillStyle = "rgba(180,180,180,0.16)";
        ctx.fillRect(0, y, W(), 5);

        ctx.fillStyle = "rgba(165,43,43,0.24)";
        ctx.fillRect(0, (y + 17) % H(), W(), 3);
    }

    // اختلال لحظه‌ای رنگ
    function colorInterference() {
        if (Math.random() > 0.45) return;

        const y = random(0, H());
        const height = random(5, 28);
        const offset = random(-30, 30);

        ctx.fillStyle = "rgba(165,43,43,0.32)";
        ctx.fillRect(offset, y, W(), height);

        ctx.fillStyle = "rgba(220,220,220,0.20)";
        ctx.fillRect(-offset, y + height, W(), 2);
    }

    // وضعیت نمایشی سیگنال
    function signalStatus() {
        ctx.textAlign = "left";
        ctx.font = "12px Consolas";
        ctx.fillStyle = "rgba(220,220,220,0.75)";

        ctx.fillText("SIGNAL: UNSTABLE", 25, H() - 90);

        ctx.fillStyle = "rgba(165,43,43,0.85)";
        ctx.fillText("VISUAL GLITCH DETECTED", 25, H() - 70);
    }

    // نوار وضعیت قرمز ضخیم
    function progressBar(progress) {
        const width = W() * 0.75;
        const height = 12;
        const x = (W() - width) / 2;
        const y = H() - 65;

        ctx.fillStyle = "#303030";
        ctx.fillRect(x, y, width, height);

        ctx.fillStyle = COLORS.red;
        ctx.fillRect(x, y, width * progress, height);

        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(x, y, width * progress, 2);
    }

    const layers = [
        industrialGrid,
        scanlines,
        glitchBlocks,
        horizontalTear,
        rgbSplit,
        noise,
        warningPanel,
        cornerMarkers
    ];

    // موتور اصلی اجرا
    function render(time) {
        if (!running) return;

        if (time - lastFrame >= 50) {
            lastFrame = time;

            const elapsed = time - startTime;

            if (elapsed < INTRO_DURATION) {
                openingLines(elapsed);
                heavyStatic(elapsed);
                signalDistortion(elapsed);
            } else {
                background();

                const mainElapsed = elapsed - INTRO_DURATION;
                const mainDuration = TOTAL_DURATION - INTRO_DURATION;
                const progress = Math.min(mainElapsed / mainDuration, 1);

                industrialGrid();

                const selected = layers.slice(1);
                const activeCount = Math.min(
                    2 + Math.floor(progress * 5),
                    selected.length
                );

                for (let i = 0; i < activeCount; i++) {
                    selected[i]();
                }

                heavyStatic(elapsed);
                verticalInterference();
                signalDistortion(elapsed);
                colorInterference();
                signalStatus();

                progressBar(progress);
            }
        }

        frameId = requestAnimationFrame(render);
    }

    // شروع اجرا
    async function start() {
        if (running) return false;

        const security = window.HAWRAZ_SECURITY;

        if (!security || !security.getStatus().initialized) {
            console.error("HAWRAZ: Security verification failed.");
            return false;
        }

        running = true;
        startTime = performance.now();
        lastFrame = 0;

        canvas.style.display = "block";
        frameId = requestAnimationFrame(render);

        await wait(TOTAL_DURATION);

        running = false;

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }

        background();
        canvas.style.display = "none";

        return true;
    }

    // توقف دستی
    function stop() {
        running = false;

        if (frameId !== null) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }

        background();
        canvas.style.display = "none";
    }

    window.HAWRAZ_ENGINE = Object.freeze({
        start,
        stop
    });
})();
