
"use strict";

(() => {
    const state = {
        version: "1.0.0",
        initialized: false,
        offline: true,
        events: []
    };

    function log(type, message) {
        state.events.push({
            type,
            message,
            time: new Date().toISOString()
        });

        console.info("[HAWRAZ SECURITY]", type, message);
    }

    function initialize() {
        if (state.initialized) {
            return;
        }

        const protocol = window.location.protocol;

        if (protocol !== "file:" &&
            protocol !== "http:" &&
            protocol !== "https:") {
            log("WARNING", "Unexpected execution protocol.");
        }

        state.initialized = true;
        log("SUCCESS", "Security module initialized.");
    }

    function getStatus() {
        return {
            version: state.version,
            initialized: state.initialized,
            offline: state.offline,
            eventCount: state.events.length
        };
    }

    function getReport() {
        return state.events.map(event => ({ ...event }));
    }

    const api = Object.freeze({
        initialize,
        getStatus,
        getReport
    });

    // اتصال صحیح ماژول به window
    window.HAWRAZ_SECURITY = api;

    initialize();
})();
