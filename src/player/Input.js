export default class Input {
    constructor(canvas) {
        this.canvas = canvas;

        this.keys = new Set();
        this.pressed = new Set();

        this.mouseX = 0;
        this.mouseY = 0;
        this.touchAxes = { forward: 0, right: 0 };
        this.isFiring = false;
        this.touchDevice = window.matchMedia("(pointer: coarse)").matches ||
            navigator.maxTouchPoints > 0;
        this.lookPointerId = null;
        this.lastLookPosition = { x: 0, y: 0 };
        this.touchActions = new Map();
        this.touchControls = null;

        window.addEventListener("keydown", (event) => {
            if (!this.keys.has(event.code)) {
                this.pressed.add(event.code);
            }

            this.keys.add(event.code);
        });

        window.addEventListener("keyup", (event) => {
            this.keys.delete(event.code);
        });

        window.addEventListener("blur", () => {
            this.keys.clear();
            this.pressed.clear();
            this.touchAxes.forward = 0;
            this.touchAxes.right = 0;
            this.isFiring = false;
            this.touchActions.clear();
            this.touchControls?.querySelectorAll(".pressed").forEach((button) => {
                button.classList.remove("pressed");
            });
        });

        document.addEventListener("mousemove", (event) => {
            if (document.pointerLockElement === this.canvas) {
                this.mouseX += event.movementX;
                this.mouseY += event.movementY;
            }
        });

        this.canvas.addEventListener("pointerdown", (event) => {
            if (!this.touchDevice || event.pointerType !== "touch") return;

            this.lookPointerId = event.pointerId;
            this.lastLookPosition = { x: event.clientX, y: event.clientY };
            this.canvas.setPointerCapture(event.pointerId);
        });

        this.canvas.addEventListener("pointermove", (event) => {
            if (event.pointerId !== this.lookPointerId) return;

            this.mouseX += event.clientX - this.lastLookPosition.x;
            this.mouseY += event.clientY - this.lastLookPosition.y;
            this.lastLookPosition = { x: event.clientX, y: event.clientY };
        });

        const endLook = (event) => {
            if (event.pointerId === this.lookPointerId) {
                this.lookPointerId = null;
            }
        };

        this.canvas.addEventListener("pointerup", endLook);
        this.canvas.addEventListener("pointercancel", endLook);

        if (this.touchDevice) this.createTouchControls();
    }

    isDown(key) {
        return this.keys.has(key);
    }

    consumePressed(key) {
        const result = this.pressed.has(key);
        this.pressed.delete(key);
        return result;
    }

    consumeMouse() {
        const movement = {
            x: this.mouseX,
            y: this.mouseY
        };

        this.mouseX = 0;
        this.mouseY = 0;

        return movement;
    }

    setTouchControlsVisible(visible) {
        if (this.touchControls) {
            this.touchControls.classList.toggle("active", visible);
        }
    }

    createTouchControls() {
        this.touchControls = document.createElement("div");
        this.touchControls.id = "touch-controls";
        this.touchControls.className = "touch-controls";
        this.touchControls.innerHTML = `
            <div class="touch-joystick" aria-label="Movement joystick">
                <div class="joystick-ring"><div class="joystick-knob"></div></div>
            </div>
            <div class="touch-actions" aria-label="Combat controls">
                <button class="touch-action touch-fire" data-touch="fire" aria-label="Fire">FIRE</button>
                <button class="touch-action touch-jump" data-touch="jump" aria-label="Jump">JUMP</button>
                <button class="touch-action touch-sprint" data-touch="sprint" aria-label="Sprint">RUN</button>
                <button class="touch-action touch-reload" data-touch="reload" aria-label="Reload">RELOAD</button>
                <button class="touch-action touch-pause" data-touch="pause" aria-label="Pause">II</button>
            </div>
        `;
        document.body.appendChild(this.touchControls);

        const joystick = this.touchControls.querySelector(".touch-joystick");
        const ring = joystick.querySelector(".joystick-ring");
        const knob = joystick.querySelector(".joystick-knob");
        let joystickPointerId = null;

        const updateJoystick = (event) => {
            const bounds = ring.getBoundingClientRect();
            const radius = bounds.width * 0.34;
            const deltaX = event.clientX - (bounds.left + bounds.width / 2);
            const deltaY = event.clientY - (bounds.top + bounds.height / 2);
            const distance = Math.hypot(deltaX, deltaY);
            const scale = distance > radius ? radius / distance : 1;
            const x = deltaX * scale;
            const y = deltaY * scale;

            this.touchAxes.right = Math.abs(x) < radius * 0.12 ? 0 : x / radius;
            this.touchAxes.forward = Math.abs(y) < radius * 0.12 ? 0 : -y / radius;
            knob.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
            joystick.classList.add("engaged");
        };

        const releaseJoystick = (event) => {
            if (event.pointerId !== joystickPointerId) return;
            joystickPointerId = null;
            this.touchAxes.forward = 0;
            this.touchAxes.right = 0;
            knob.style.transform = "translate(-50%, -50%)";
            joystick.classList.remove("engaged");
        };

        joystick.addEventListener("pointerdown", (event) => {
            event.preventDefault();
            joystickPointerId = event.pointerId;
            joystick.setPointerCapture(event.pointerId);
            updateJoystick(event);
        });
        joystick.addEventListener("pointermove", (event) => {
            if (event.pointerId === joystickPointerId) updateJoystick(event);
        });
        joystick.addEventListener("pointerup", releaseJoystick);
        joystick.addEventListener("pointercancel", releaseJoystick);

        this.touchControls.addEventListener("pointerdown", (event) => {
            const button = event.target.closest("[data-touch]");
            if (!button) return;

            event.preventDefault();
            const action = button.dataset.touch;
            this.touchActions.set(event.pointerId, action);
            button.setPointerCapture(event.pointerId);
            button.classList.add("pressed");

            if (action === "fire") this.isFiring = true;
            if (action === "sprint") this.keys.add("ShiftLeft");
            if (action === "jump") this.pressed.add("Space");
            if (action === "reload") this.pressed.add("KeyR");
            if (action === "pause") this.pressed.add("Escape");
        });

        const releaseAction = (event) => {
            const action = this.touchActions.get(event.pointerId);
            if (!action) return;

            this.touchActions.delete(event.pointerId);
            event.target.classList.remove("pressed");
            if (action === "fire") this.isFiring = false;
            if (action === "sprint") this.keys.delete("ShiftLeft");
        };

        this.touchControls.addEventListener("pointerup", releaseAction);
        this.touchControls.addEventListener("pointercancel", releaseAction);
    }
}