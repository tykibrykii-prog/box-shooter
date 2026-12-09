
export default class Menu {
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.screen = "main";
        this.returnScreen = "main";

        this.sensitivity = 0.002;
        this.volume = 0.8;
        this.mode = "standard";
        this.gameOver = false;
        this.transitionTimer = null;

        this.root = document.createElement("div");
        this.root.id = "game-menu";

        document.body.appendChild(this.root);

        this.root.addEventListener("click", (event) => {
            const modeButton = event.target.closest("[data-mode]");
            if (modeButton) {
                this.mode = modeButton.dataset.mode;
                this.callbacks.onMode(this.mode);
                this.show("main");
                return;
            }

            const button = event.target.closest("[data-action]");
            if (!button) return;

            const action = button.dataset.action;

            if (action === "play") {
                this.callbacks.onPlay();
            }

            if (action === "resume") {
                this.callbacks.onResume();
            }

            if (action === "settings") {
                this.showSettings(this.screen);
            }

            if (action === "back") {
                this.show(this.returnScreen);
            }

            if (action === "main") {
                this.callbacks.onMainMenu();
            }

            if (action === "statistics") this.show("statistics");
            if (action === "controls") this.show("controls");

        });

        this.root.addEventListener("input", (event) => {
            const setting = event.target.dataset.setting;
            const value = Number(event.target.value);

            if (setting === "sensitivity") {
                this.sensitivity = value;
                this.callbacks.onSensitivity(value);

                const output = this.root.querySelector("#sensitivity-value");
                if (output) output.textContent = value.toFixed(4);
            }

            if (setting === "volume") {
                this.volume = value;
                this.callbacks.onVolume(value);

                const output = this.root.querySelector("#volume-value");
                if (output) output.textContent =
                    `${Math.round(value * 100)}%`;
            }
        });

        this.root.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && this.screen !== "main") {
                event.preventDefault();
                this.show(this.returnScreen);
            }
        });

        this.showMain();
    }

    show(screen) {
        this.screen = screen;
        window.clearTimeout(this.transitionTimer);
        this.root.classList.remove("is-visible");
        this.root.style.display = "flex";

        if (screen === "main") {
            this.root.innerHTML = `
                <div class="menu-atmosphere" aria-hidden="true"><div class="atmosphere-grid"></div><div class="atmosphere-beam"></div><div class="atmosphere-frame"></div></div>
                <header class="menu-topline"><span><i class="status-light"></i> SYSTEMS NOMINAL</span><span>TRAINING SECTOR <b>04</b></span><span class="topline-build">BUILD 0.2.0 <b>///</b></span></header>
                <main class="menu-layout">
                    <section class="menu-brand-block"><div class="brand-kicker"><span>TACTICAL SIMULATION</span><span>EST. 2049</span></div><h1 class="menu-brand">BOX<span>SHOOTER</span></h1><div class="brand-rule"><span></span><b>COMBAT PROTOCOL 01</b></div><p class="brand-copy">ENTER THE ARENA.<br>HOLD YOUR GROUND.</p><div class="brand-coordinate">N 41°24'12.2" &nbsp; E 02°10'26.5"</div></section>
                    <section class="menu-console" aria-label="Main menu"><div class="console-heading"><span>01 / DEPLOYMENT</span><span>SELECT LOADOUT</span></div>
                        <button data-action="play" class="menu-button primary"><span class="button-index">01</span><span class="button-label">${this.gameOver ? "DEPLOY AGAIN" : "ENTER ARENA"}</span><span class="button-arrow" aria-hidden="true">&#8594;</span></button>
                        <div class="mode-heading">GAME MODE <span>///</span></div><div class="mode-select" role="group" aria-label="Game mode">
                            <button data-mode="standard" class="mode-option ${this.mode === "standard" ? "selected" : ""}" aria-pressed="${this.mode === "standard"}"><span>01</span><b>STANDARD</b><small>100 HP / TACTICAL PACE</small></button>
                            <button data-mode="hardcore" class="mode-option ${this.mode === "hardcore" ? "selected" : ""}" aria-pressed="${this.mode === "hardcore"}"><span>02</span><b>HARDCORE</b><small>65 HP / HIGH PRESSURE</small></button>
                        </div><nav class="menu-links" aria-label="Menu"><button data-action="settings" class="text-action">SETTINGS <span>+</span></button><button data-action="statistics" class="text-action">STATISTICS <span>+</span></button><button data-action="controls" class="text-action">CONTROLS <span>+</span></button></nav>
                    </section>
                </main><footer class="menu-footer"><span><b>01</b> / 03 OPERATIVE READY</span><span>WASD MOVE <i></i> MOUSE AIM <i></i> LMB FIRE</span><span>© BOX SHOOTER DIVISION</span></footer>
            `;
            this.gameOver = false;
        }

        if (screen === "pause") {
            this.root.innerHTML = `
                <div class="menu-atmosphere" aria-hidden="true"><div class="atmosphere-grid"></div><div class="atmosphere-beam"></div><div class="atmosphere-frame"></div></div>
                <header class="menu-topline"><span><i class="status-light"></i> PAUSED</span><span>COMBAT SESSION SUSPENDED</span><span class="topline-build">ESC TO RESUME <b>///</b></span></header>
                <main class="subscreen-layout"><div class="subscreen-title"><span class="eyebrow">FIELD CONTROL / 02</span><h1>HOLD<br><em>POSITION</em></h1><p>Combat simulation is on standby.</p></div>
                    <section class="menu-console compact-console" aria-label="Pause menu">
                        <button data-action="resume" class="menu-button primary"><span class="button-index">01</span><span class="button-label">RESUME SESSION</span><span class="button-arrow">&#8594;</span></button>
                        <button data-action="settings" class="menu-button"><span class="button-index">02</span><span class="button-label">SETTINGS</span><span class="button-arrow">&#8594;</span></button>
                        <button data-action="main" class="menu-button"><span class="button-index">03</span><span class="button-label">END SESSION</span><span class="button-arrow">&#8594;</span></button>
                    </section></main><footer class="menu-footer"><span>SESSION PAUSED</span><span>ESC / RESUME</span><span>BOX SHOOTER / 0.2.0</span></footer>
            `;
        }

        if (screen === "settings") {
            this.root.innerHTML = `
                <div class="menu-atmosphere" aria-hidden="true"><div class="atmosphere-grid"></div><div class="atmosphere-beam"></div><div class="atmosphere-frame"></div></div>
                <header class="menu-topline"><span><i class="status-light"></i> SYSTEM CONFIGURATION</span><span>PROFILE / LOCAL</span><span class="topline-build">SETTINGS <b>///</b></span></header>
                <main class="subscreen-layout"><div class="subscreen-title"><span class="eyebrow">CONFIGURATION / 03</span><h1>FIELD<br><em>SETTINGS</em></h1><p>Adjust your operational parameters.</p></div>
                <section class="settings-console" aria-label="Settings">

                    <div class="setting">
                        <label for="sensitivity">MOUSE SENSITIVITY <span id="sensitivity-value">${this.sensitivity.toFixed(4)}</span></label>

                        <input
                            id="sensitivity"
                            type="range"
                            min="0.0005"
                            max="0.005"
                            step="0.0001"
                            value="${this.sensitivity}"
                            data-setting="sensitivity"
                        >
                    </div>

                    <div class="setting">
                        <label for="volume">MASTER VOLUME <span id="volume-value">${Math.round(this.volume * 100)}%</span></label>

                        <input
                            id="volume"
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value="${this.volume}"
                            data-setting="volume"
                        >
                    </div>

                    <div class="console-note"><i class="status-light"></i> CHANGES APPLY IMMEDIATELY</div>
                    <button data-action="back" class="menu-button primary"><span class="button-index">&#8592;</span><span class="button-label">BACK</span><span class="button-arrow">ESC</span></button>
                </section></main><footer class="menu-footer"><span>LOCAL PROFILE</span><span>INPUT / AUDIO</span><span>BOX SHOOTER / 0.2.0</span></footer>
            `;
        }

        if (screen === "statistics") {
            const stats = this.callbacks.getStatistics();
            this.root.innerHTML = `
                <div class="menu-atmosphere" aria-hidden="true"><div class="atmosphere-grid"></div><div class="atmosphere-beam"></div><div class="atmosphere-frame"></div></div>
                <header class="menu-topline"><span><i class="status-light"></i> AFTER ACTION REPORT</span><span>RECORD / CURRENT RUN</span><span class="topline-build">INTEL <b>///</b></span></header>
                <main class="subscreen-layout"><div class="subscreen-title"><span class="eyebrow">PERFORMANCE / 04</span><h1>COMBAT<br><em>RECORD</em></h1><p>Current operational statistics.</p></div>
                    <section class="stats-console" aria-label="Statistics">
                        <div class="stat-row"><span>ELIMINATIONS</span><b>${stats.kills}</b></div><div class="stat-row"><span>WAVE REACHED</span><b>${stats.wave}</b></div><div class="stat-row"><span>VITALITY</span><b>${stats.health}<small> HP</small></b></div>
                        <button data-action="back" class="menu-button primary"><span class="button-index">&#8592;</span><span class="button-label">BACK</span><span class="button-arrow">ESC</span></button>
                    </section></main><footer class="menu-footer"><span>LIVE SESSION DATA</span><span>NO CLOUD RECORD FOUND</span><span>BOX SHOOTER / 0.2.0</span></footer>
            `;
        }

        if (screen === "controls") {
            this.root.innerHTML = `
                <div class="menu-atmosphere" aria-hidden="true"><div class="atmosphere-grid"></div><div class="atmosphere-beam"></div><div class="atmosphere-frame"></div></div>
                <header class="menu-topline"><span><i class="status-light"></i> OPERATIVE FIELD GUIDE</span><span>INPUT SCHEME / KEYBOARD + MOUSE</span><span class="topline-build">CONTROLS <b>///</b></span></header>
                <main class="subscreen-layout"><div class="subscreen-title"><span class="eyebrow">FIELD MANUAL / 05</span><h1>INPUT<br><em>PROTOCOL</em></h1><p>Standard operative configuration.</p></div>
                    <section class="controls-console" aria-label="Controls">
                        <div class="control-row"><span>MOVEMENT</span><b><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></b></div><div class="control-row"><span>SPRINT</span><b><kbd>SHIFT</kbd></b></div><div class="control-row"><span>JUMP</span><b><kbd>SPACE</kbd></b></div><div class="control-row"><span>AIM</span><b>MOUSE</b></div><div class="control-row"><span>FIRE</span><b><kbd>LMB</kbd></b></div><div class="control-row"><span>RELOAD</span><b><kbd>R</kbd></b></div><div class="control-row"><span>PAUSE</span><b><kbd>ESC</kbd></b></div>
                        <button data-action="back" class="menu-button primary"><span class="button-index">&#8592;</span><span class="button-label">BACK</span><span class="button-arrow">ESC</span></button>
                    </section></main><footer class="menu-footer"><span>OPERATIVE FIELD GUIDE</span><span>INPUT / KEYBOARD + MOUSE</span><span>BOX SHOOTER / 0.2.0</span></footer>
            `;
        }

        this.transitionTimer = window.setTimeout(() => {
            this.root.classList.add("is-visible");
            this.root.querySelector("button")?.focus({ preventScroll: true });
        }, 20);
    }

    showMain(gameOver = false) {
        this.gameOver = gameOver;
        this.show("main");
    }

    showPause() {
        this.show("pause");
    }

    showSettings(returnScreen) {
        this.returnScreen = returnScreen;
        this.show("settings");
    }

    hide() {
        this.root.style.display = "none";
    }
}
