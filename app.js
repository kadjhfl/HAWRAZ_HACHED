
"use strict";

/*
 * HAWRAZ CYBER LAB
 * INTRUSION VISUAL ENGINE
 * Randomized Signal Disruption Edition
 *
 * VISUAL SIMULATION ONLY
 * No network access
 * No system modification
 * No private data collection
 */

(() => {
    // --------------------------------------------------
    // SECURITY GATE
    // --------------------------------------------------

    if (
        !window.HAWRAZ_SECURITY ||
        typeof window.HAWRAZ_SECURITY.getStatus !== "function"
    ) {
        console.error("[HAWRAZ] Security module unavailable.");
        return;
    }

    let securityStatus;

    try {
        securityStatus = window.HAWRAZ_SECURITY.getStatus();
    } catch (error) {
        console.error("[HAWRAZ] Security verification failed.");
        return;
    }

    if (!securityStatus || securityStatus.initialized !== true) {
        console.error("[HAWRAZ] Security verification rejected.");
        return;
    }

    // --------------------------------------------------
    // CONFIGURATION
    // --------------------------------------------------

    const CONFIG = {
        shutdownDuration: 1400,
        blackoutDuration: 5000,

        fragmentMinDelay: 100,
        fragmentMaxDelay: 850,

        greenMinDelay: 350,
        greenMaxDelay: 1800,

        glitchMinDelay: 450,
        glitchMaxDelay: 2200
    };

    const random = (min, max) =>
        Math.floor(Math.random() * (max - min + 1)) + min;

    const choose = (items) =>
        items[random(0, items.length - 1)];

    const sleep = (ms) =>
        new Promise(resolve => window.setTimeout(resolve, ms));

    // --------------------------------------------------
    // TIMER MANAGEMENT
    // --------------------------------------------------

    const activeTimers = new Set();

    let effectsRunning = false;

    function schedule(callback, delay) {
        let timer;

        timer = window.setTimeout(() => {
            activeTimers.delete(timer);

            if (effectsRunning) {
                callback();
            }
        }, delay);

        activeTimers.add(timer);
        return timer;
    }

    function clearAllTimers() {
        for (const timer of activeTimers) {
            window.clearTimeout(timer);
        }

        activeTimers.clear();
    }

    // --------------------------------------------------
    // THEME
    // --------------------------------------------------

    function installTheme() {
        const style = document.createElement("style");

        style.id = "hawraz-intrusion-theme";

        style.textContent = `
            #hawraz-terminal {
                position: fixed;
                inset: 0;
                z-index: 850;
                overflow: hidden;
                padding: clamp(15px, 3vw, 38px);
                background: #010403;
                color: #b8ffc9;
                font-family: Consolas, "Courier New", monospace;
            }

            #hawraz-terminal::before {
                content: "";
                position: absolute;
                inset: 0;
                pointer-events: none;
                z-index: 4;
                background:
                    repeating-linear-gradient(
                        to bottom,
                        transparent 0px,
                        transparent 3px,
                        rgba(0,255,100,.035) 4px
                    );
            }

            .hawraz-terminal-header {
                display: flex;
                justify-content: space-between;
                gap: 15px;
                flex-wrap: wrap;
                border-bottom: 1px solid rgba(0,255,100,.35);
                padding-bottom: 13px;
                margin-bottom: 22px;
                color: #7bdb9a;
                font-size: 11px;
                letter-spacing: 2px;
            }

            .hawraz-terminal-warning {
                color: #ff4545;
                font-weight: bold;
            }

            .hawraz-terminal-content {
                position: relative;
                z-index: 5;
                max-width: 1050px;
                max-height: calc(100vh - 115px);
                overflow: hidden;
            }

            .hawraz-terminal-line {
                min-height: 23px;
                margin: 7px 0;
                font-size: clamp(11px, 1.55vw, 14px);
                line-height: 1.65;
                color: #a6eeb9;
                overflow-wrap: anywhere;
                text-shadow: 0 0 7px rgba(0,255,100,.22);
            }

            .hawraz-terminal-line.system {
                color: #65ff9a;
            }

            .hawraz-terminal-line.warning {
                color: #ff5858;
            }

            .hawraz-terminal-line.info {
                color: #68c9ff;
            }

            .hawraz-terminal-line.dim {
                color: #688d75;
            }

            .hawraz-terminal-line.strong {
                color: #e0ffe8;
                font-weight: bold;
            }

            #hawraz-effects {
                position: fixed;
                inset: 0;
                z-index: 875;
                pointer-events: none;
                overflow: hidden;
                opacity: 0;
                transition: opacity .25s ease;
                mix-blend-mode: screen;
            }

            #hawraz-effects.active {
                opacity: 1;
            }

            #hawraz-effects::before {
                content: "";
                position: absolute;
                inset: 0;
                opacity: 0;
                background: rgba(0,255,65,.13);
                transition: opacity 45ms linear;
            }

            #hawraz-effects.green-flash::before {
                opacity: 1;
            }

            #hawraz-effects.blue-flash::before {
                opacity: 1;
                background: rgba(0,110,255,.19);
            }

            #hawraz-effects.random-glitch {
                animation: none !important;
                filter: contrast(1.5) brightness(1.2);
                transform: translateX(2px);
            }

            .hawraz-code-fragment {
                position: absolute;
                max-width: 75vw;
                overflow: hidden;
                white-space: nowrap;
                pointer-events: none;
                font-family: Consolas, monospace;
                font-weight: bold;
                text-shadow: 0 0 9px currentColor;
                opacity: 0;
                animation: none !important;
                will-change: opacity, transform;
            }

            .hawraz-code-fragment.visible {
                opacity: 1;
            }

            .hawraz-code-fragment.vanish {
                opacity: 0;
                transform: translateX(var(--fragment-shift, 15px))
                           scaleY(.25);
                transition:
                    opacity 100ms linear,
                    transform 130ms ease-out;
            }

            .hawraz-glitch-bar {
                position: absolute;
                left: 0;
                width: 100%;
                height: 2px;
                opacity: 0;
                background: rgba(0,255,100,.8);
                box-shadow: 0 0 12px rgba(0,255,100,.6);
                animation: none !important;
                transition: opacity 30ms linear;
            }

            .hawraz-glitch-bar.visible {
                opacity: var(--bar-opacity, .8);
            }

            .hawraz-glitch-bar.blue {
                background: rgba(0,145,255,.85);
                box-shadow: 0 0 12px rgba(0,145,255,.6);
            }

            .hawraz-glitch-bar.red {
                background: rgba(255,35,35,.8);
                box-shadow: 0 0 12px rgba(255,35,35,.5);
            }

            #hawraz-shutdown-screen {
                position: fixed;
                inset: 0;
                z-index: 950;
                display: flex;
                align-items: center;
                justify-content: center;
                background: #000;
                color: #d9ffe2;
                opacity: 0;
                pointer-events: none;
                font-family: Consolas, monospace;
                font-size: clamp(13px, 2vw, 19px);
                letter-spacing: 4px;
                transition: opacity .2s linear;
            }

            #hawraz-shutdown-screen.active {
                opacity: 1;
            }

            #hawraz-shutdown-screen::before {
                content: "";
                position: absolute;
                left: 0;
                right: 0;
                top: 50%;
                height: 3px;
                background: #baffc9;
                box-shadow: 0 0 20px #00ff62;
                animation: hawrazShutdownLine 1.4s forwards;
            }

            @keyframes hawrazShutdownLine {
                0% { opacity: 1; transform: scaleX(1); }
                70% { opacity: 1; transform: scaleX(.35); }
                100% { opacity: 0; transform: scaleX(0); }
            }

            #hawraz-blackout-screen {
                position: fixed;
                inset: 0;
                z-index: 960;
                background: #000;
                opacity: 0;
                pointer-events: none;
                transition: opacity .2s linear;
            }

            #hawraz-blackout-screen.active {
                opacity: 1;
            }

            #reveal {
                z-index: 980;
            }

            .hawraz-progress {
                position: fixed;
                z-index: 890;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 7px;
                background: rgba(255,0,0,.12);
                overflow: hidden;
            }

            .hawraz-progress-fill {
                height: 100%;
                width: 0%;
                background: #ff2525;
                box-shadow: 0 0 18px #ff2525;
                transition: width .5s linear;
            }

            @media (max-width: 600px) {
                .hawraz-terminal-header {
                    font-size: 9px;
                }

                .hawraz-terminal-content {
                    max-height: calc(100vh - 100px);
                }
            }
        `;

        document.head.appendChild(style);
    }

    // --------------------------------------------------
    // BROWSER-EXPOSED INFORMATION
    // --------------------------------------------------

    function getLocalInfo() {
        const screenSize =
            `${window.screen.width}x${window.screen.height}`;

        let timezone = "Unknown";

        try {
            timezone =
                Intl.DateTimeFormat().resolvedOptions().timeZone;
        } catch (_) {}

        return [
            `PLATFORM: ${navigator.platform || "Unavailable"}`,
            `LANGUAGE: ${navigator.language || "Unavailable"}`,
            `LOGICAL CORES: ${navigator.hardwareConcurrency || "Unavailable"}`,
            `DEVICE MEMORY ESTIMATE: ${
                navigator.deviceMemory
                    ? `${navigator.deviceMemory} GB`
                    : "Unavailable"
            }`,
            `DISPLAY: ${screenSize}`,
            `TIMEZONE: ${timezone}`,
            `BROWSER: ${navigator.userAgent}`
        ];
    }

    // --------------------------------------------------
    // TERMINAL
    // --------------------------------------------------

    let terminal = null;
    let terminalContent = null;
    let progressFill = null;

    function createTerminal() {
        terminal = document.createElement("div");
        terminal.id = "hawraz-terminal";

        terminal.innerHTML = `
            <div class="hawraz-terminal-header">
                <span>HAWRAZ // CYBER LAB</span>
                <span class="hawraz-terminal-warning">
                    UNKNOWN ACTIVITY
                </span>
                <span>OFFLINE SIMULATION</span>
            </div>

            <div class="hawraz-terminal-content"></div>

            <div class="hawraz-progress">
                <div class="hawraz-progress-fill"></div>
            </div>
        `;

        document.body.appendChild(terminal);

        terminalContent =
            terminal.querySelector(".hawraz-terminal-content");

        progressFill =
            terminal.querySelector(".hawraz-progress-fill");
    }

    function addLine(text, type = "") {
        if (!terminalContent) return null;

        const line = document.createElement("div");

        line.className = `hawraz-terminal-line ${type}`;
        line.textContent = text;

        terminalContent.appendChild(line);

        terminalContent.scrollTop =
            terminalContent.scrollHeight;

        return line;
    }

    async function typeLine(text, type = "") {
        const line = addLine("", type);

        if (!line) return;

        for (let i = 0; i < text.length; i++) {
            line.textContent += text[i];

            const character = text[i];

            let delay = random(9, 28);

            if (character === " ") delay = random(2, 12);
            if (".:>".includes(character)) delay = random(35, 100);
            if (character === "\n") delay = random(80, 150);

            await sleep(delay);
        }
    }

    async function showLines(lines, delayMin = 150, delayMax = 420) {
        for (const item of lines) {
            await typeLine(item.text, item.type || "");
            await sleep(random(delayMin, delayMax));
        }
    }

    function setProgress(value) {
        if (progressFill) {
            progressFill.style.width = `${value}%`;
        }
    }

    // --------------------------------------------------
    // RANDOMIZED VISUAL EFFECT ENGINE
    // --------------------------------------------------

    let effectsContainer = null;
    let effectLevel = 1;

    const fragments = [
        "SIGNAL_FRAGMENT_0x7F",
        "UNKNOWN_SOURCE",
        "TRACE_SEQUENCE_INTERRUPTED",
        "0xA4 0xFF 0x09 0xC1",
        "BUFFER_OVERFLOW",
        "ACCESS_PATTERN_UNKNOWN",
        "DATA_STREAM_UNSTABLE",
        "SIGNAL_LOSS // 0x04",
        "ERR_CONNECTION_STATE",
        "0x7F 0x2A 0xD9 0x00",
        "UNRECOGNIZED_SEQUENCE",
        "MEMORY_REGION_UNAVAILABLE",
        "PROCESS_STATE_UNKNOWN",
        "SYSTEM_RESPONSE_DELAYED",
        "FRAGMENTATION_DETECTED",
        "SIGNAL_COLLISION",
        "PACKET_SEQUENCE_INVALID",
        "RESPONSE_TIMEOUT",
        "0xFF 0x01 0xA7 0xCC"
    ];

    function createEffects() {
        if (effectsContainer) return;

        effectsContainer = document.createElement("div");
        effectsContainer.id = "hawraz-effects";

        document.body.appendChild(effectsContainer);

        effectsContainer.classList.add("active");

        for (let i = 0; i < 14; i++) {
            const bar = document.createElement("div");

            bar.className = "hawraz-glitch-bar";
            bar.style.top = `${random(2, 98)}%`;

            effectsContainer.appendChild(bar);
        }

        effectsRunning = true;

        scheduleRandomFragments();
        scheduleRandomFlashes();
        scheduleRandomGlitches();
    }

    function scheduleRandomFragments() {
        if (!effectsRunning) return;

        const delay = random(
            CONFIG.fragmentMinDelay,
            CONFIG.fragmentMaxDelay
        );

        schedule(() => {
            createRandomFragment();
            scheduleRandomFragments();
        }, delay);
    }

    function createRandomFragment() {
        if (!effectsContainer || !effectsRunning) return;

        const fragment = document.createElement("div");

        fragment.className = "hawraz-code-fragment";
        fragment.textContent = choose(fragments);

        const colors = [
            "#35ff79",
            "#8affaa",
            "#00baff",
            "#6ddcff",
            "#b5ffc9",
            "#8c9e95"
        ];

        fragment.style.color = choose(colors);
        fragment.style.left = `${random(0, 78)}%`;
        fragment.style.top = `${random(4, 94)}%`;
        fragment.style.fontSize = `${random(9, 17)}px`;
        fragment.style.letterSpacing = `${random(0, 3)}px`;

        fragment.style.transform =
            `translate(${random(-35, 35)}px, ${random(-15, 15)}px)`;

        effectsContainer.appendChild(fragment);

        const appearDelay = random(10, 120);
        const visibleDuration = random(180, 1250);

        schedule(() => {
            if (!fragment.isConnected) return;

            fragment.classList.add("visible");

            if (Math.random() < 0.35) {
                schedule(() => {
                    if (!fragment.isConnected) return;

                    fragment.style.opacity = "0";
                }, random(40, 160));

                schedule(() => {
                    if (!fragment.isConnected) return;

                    fragment.style.opacity = "";
                }, random(90, 240));
            }

            schedule(() => {
                if (!fragment.isConnected) return;

                fragment.classList.add("vanish");

                schedule(() => {
                    fragment.remove();
                }, random(90, 180));
            }, visibleDuration);
        }, appearDelay);
    }

    function scheduleRandomFlashes() {
        if (!effectsRunning) return;

        schedule(() => {
            createRandomFlash();
            scheduleRandomFlashes();
        }, random(
            CONFIG.greenMinDelay,
            CONFIG.greenMaxDelay
        ));
    }

    function createRandomFlash() {
        if (!effectsContainer || !effectsRunning) return;

        effectsContainer.classList.remove(
            "green-flash",
            "blue-flash"
        );

        const flashType = Math.random();

        if (flashType < 0.68) {
            effectsContainer.classList.add("green-flash");
        } else {
            effectsContainer.classList.add("blue-flash");
        }

        const duration = random(35, 210);

        schedule(() => {
            if (!effectsContainer) return;

            effectsContainer.classList.remove(
                "green-flash",
                "blue-flash"
            );
        }, duration);
    }

    function scheduleRandomGlitches() {
        if (!effectsRunning) return;

        schedule(() => {
            createRandomGlitch();
            scheduleRandomGlitches();
        }, random(
            CONFIG.glitchMinDelay,
            CONFIG.glitchMaxDelay
        ));
    }

    function createRandomGlitch() {
        if (!effectsContainer || !effectsRunning) return;

        const bars = effectsContainer.querySelectorAll(
            ".hawraz-glitch-bar"
        );

        if (!bars.length) return;

        const count = random(1, effectLevel * 3 + 1);

        effectsContainer.classList.add("random-glitch");

        for (let i = 0; i < count; i++) {
            const bar = choose(Array.from(bars));

            bar.classList.remove("blue", "red");

            const colorChoice = Math.random();

            if (colorChoice > 0.86) {
                bar.classList.add("red");
            } else if (colorChoice > 0.55) {
                bar.classList.add("blue");
            }

            bar.style.top = `${random(0, 100)}%`;
            bar.style.height = `${random(1, 8)}px`;

            bar.style.setProperty(
                "--bar-opacity",
                (Math.random() * 0.65 + 0.25).toFixed(2)
            );

            bar.classList.add("visible");

            schedule(() => {
                bar.classList.remove("visible", "blue", "red");
            }, random(35, 190));
        }

        schedule(() => {
            if (effectsContainer) {
                effectsContainer.classList.remove("random-glitch");
            }
        }, random(40, 180));
    }

    function setEffectLevel(level) {
        effectLevel = Math.max(1, Math.min(3, level));

        if (!effectsContainer) return;

        effectsContainer.dataset.level =
            String(effectLevel);

        if (effectLevel >= 2) {
            effectsContainer.style.filter =
                "contrast(1.2) brightness(1.1)";
        }

        if (effectLevel >= 3) {
            effectsContainer.style.filter =
                "contrast(1.5) brightness(1.2)";
        }
    }

    function removeEffects() {
        effectsRunning = false;

        clearAllTimers();

        if (effectsContainer) {
            effectsContainer.remove();
            effectsContainer = null;
        }
    }

    // --------------------------------------------------
    // INCIDENT SIMULATION
    // --------------------------------------------------

    async function runTerminal() {
        createEffects();
        setEffectLevel(1);

        await showLines([
            {
                text: "[!] UNKNOWN ACTIVITY DETECTED",
                type: "warning"
            },
            {
                text: "[*] Initializing local visual engine...",
                type: "system"
            },
            {
                text: "[*] External network connection: DISABLED",
                type: "info"
            },
            {
                text: "[*] Private data access: NOT PERFORMED",
                type: "dim"
            }
        ]);

        setProgress(12);

        await sleep(random(300, 650));

        await showLines([
            {
                text: "Analyzing incoming signal pattern...",
                type: "system"
            },
            {
                text: "Signal signature: UNRECOGNIZED",
                type: "warning"
            },
            {
                text: "Visual event sequence: ACTIVE",
                type: "info"
            },
            {
                text: "Remote connection: NONE",
                type: "dim"
            }
        ]);

        setEffectLevel(2);
        setProgress(28);

        await sleep(random(250, 650));

        await typeLine(
            "Inspecting browser-exposed environment metadata...",
            "system"
        );

        const localInfo = getLocalInfo();

        for (const info of localInfo) {
            await typeLine(`> ${info}`, "dim");
            await sleep(random(90, 240));
        }

        setProgress(48);

        await sleep(random(300, 700));

        await showLines([
            {
                text: "WARNING: SIGNAL INSTABILITY INCREASING",
                type: "warning"
            },
            {
                text: "Visual buffer state: UNSTABLE",
                type: "warning"
            },
            {
                text: "Camera permission: NOT REQUESTED",
                type: "dim"
            },
            {
                text: "Microphone permission: NOT REQUESTED",
                type: "dim"
            },
            {
                text: "Storage access: NOT REQUESTED",
                type: "dim"
            },
            {
                text: "Data transmission: DISABLED",
                type: "info"
            }
        ]);

        setEffectLevel(3);
        setProgress(70);

        await sleep(random(350, 750));

        await showLines([
            {
                text: "Reconstructing simulated event sequence...",
                type: "system"
            },
            {
                text: "Signal integrity: CRITICAL",
                type: "warning"
            },
            {
                text: "Local visual subsystem: OVERLOADED",
                type: "warning"
            },
            {
                text: "System modification: NONE",
                type: "dim"
            }
        ]);

        setProgress(88);

        await sleep(random(350, 700));

        await showLines([
            {
                text: "FINAL DIAGNOSTIC",
                type: "strong"
            },
            {
                text: "----------------------------------------",
                type: "dim"
            },
            {
                text: "This is a visual simulation.",
                type: "info"
            },
            {
                text: "No device compromise has occurred.",
                type: "dim"
            },
            {
                text: "Preparing visual shutdown sequence...",
                type: "warning"
            }
        ]);

        setProgress(100);

        await sleep(random(500, 900));
    }

    // --------------------------------------------------
    // CINEMATIC SHUTDOWN
    // --------------------------------------------------

    async function runShutdown() {
        removeEffects();

        if (terminal) {
            terminal.remove();
            terminal = null;
            terminalContent = null;
            progressFill = null;
        }

        const intro = document.getElementById("intro");

        if (intro) {
            intro.style.display = "none";
        }

        let shutdown =
            document.getElementById("hawraz-shutdown-screen");

        if (!shutdown) {
            shutdown = document.createElement("div");
            shutdown.id = "hawraz-shutdown-screen";

            shutdown.innerHTML =
                "<span>SYSTEM SHUTDOWN SIMULATION</span>";

            document.body.appendChild(shutdown);
        }

        let blackout =
            document.getElementById("hawraz-blackout-screen");

        if (!blackout) {
            blackout = document.createElement("div");
            blackout.id = "hawraz-blackout-screen";

            document.body.appendChild(blackout);
        }

        shutdown.classList.add("active");

        await sleep(CONFIG.shutdownDuration);

        shutdown.classList.remove("active");
        blackout.classList.add("active");

        await sleep(CONFIG.blackoutDuration);

        shutdown.remove();
        blackout.remove();

        const reveal = document.getElementById("reveal");

        if (reveal) {
            reveal.style.display = "flex";
            reveal.style.opacity = "1";
            reveal.style.visibility = "visible";
        }
    }

    // --------------------------------------------------
    // MAIN SEQUENCE
    // --------------------------------------------------

    async function runShow() {
        const intro = document.getElementById("intro");

        if (intro) {
            intro.style.display = "none";
        }

        createTerminal();

        try {
            await runTerminal();
            await runShutdown();
        } catch (error) {
            console.error("[HAWRAZ] Simulation error:", error);

            removeEffects();

            if (terminal) {
                terminal.remove();
                terminal = null;
            }

            const reveal = document.getElementById("reveal");

            if (reveal) {
                reveal.style.display = "flex";
                reveal.style.visibility = "visible";
                reveal.style.opacity = "1";
            }
        }
    }

    // --------------------------------------------------
    // START
    // --------------------------------------------------

    installTheme();

    const intro = document.getElementById("intro");

    if (intro) {
        intro.style.display = "none";
        intro.innerHTML = "";
    }

    const reveal = document.getElementById("reveal");

    if (reveal) {
        reveal.style.display = "none";
    }

    // Start immediately. No HAWRAZ splash screen.
    runShow();

})();
