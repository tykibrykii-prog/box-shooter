
export default class Menu {
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.screen = "main";
        this.returnScreen = "main";

        this.sensitivity = 0.002;
        this.volume = 0.8;

        this.root = document.createElement("div");
        this.root.id = "game-menu";

        document.body.appendChild(this.root);

        this.root.addEventListener("click", (event) => {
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

        this.showMain();
    }

    show(screen) {
        this.screen = screen;
        this.root.style.display = "flex";

        if (screen === "main") {
            this.root.innerHTML = `
                <div class="menu-panel">
                    <div class="menu-brand">BOX<span>SHOOTER</span></div>
                    <div class="menu-subtitle">FIRST PERSON EXPERIENCE</div>

                    <div class="menu-buttons">
                        <button data-action="play" class="menu-button primary">
                            PLAY
                        </button>

                        <button data-action="settings" class="menu-button">
                            SETTINGS
                        </button>
                    </div>

                    <div class="menu-footer">VERSION 0.1.0 | DEVELOPMENT BUILD</div>
                </div>
            `;
        }

        if (screen === "pause") {
            this.root.innerHTML = `
                <div class="menu-panel">
                    <div class="menu-brand">PAUSED</div>
                    <div class="menu-subtitle">GAME IS PAUSED</div>

                    <div class="menu-buttons">
                        <button data-action="resume" class="menu-button primary">
                            RESUME
                        </button>

                        <button data-action="settings" class="menu-button">
                            SETTINGS
                        </button>

                        <button data-action="main" class="menu-button">
                            MAIN MENU
                        </button>
                    </div>
                </div>
            `;
        }

        if (screen === "settings") {
            this.root.innerHTML = `
                <div class="menu-panel settings-panel">
                    <div class="menu-brand">SETTINGS</div>

                    <div class="setting">
                        <label>
                            MOUSE SENSITIVITY
                            <span id="sensitivity-value">${this.sensitivity.toFixed(4)}</span>
                        </label>

                        <input
                            type="range"
                            min="0.0005"
                            max="0.005"
                            step="0.0001"
                            value="${this.sensitivity}"
                            data-setting="sensitivity"
                        >
                    </div>

                    <div class="setting">
                        <label>
                            VOLUME
                            <span id="volume-value">${Math.round(this.volume * 100)}%</span>
                        </label>

                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value="${this.volume}"
                            data-setting="volume"
                        >
                    </div>

                    <div class="menu-buttons">
                        <button data-action="back" class="menu-button primary">
                            BACK
                        </button>
                    </div>
                </div>
            `;
        }
    }

    showMain() {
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
