export default class Input {
    constructor(canvas) {
        this.canvas = canvas;

        this.keys = new Set();
        this.pressed = new Set();

        this.mouseX = 0;
        this.mouseY = 0;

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
        });

        this.canvas.addEventListener("click", () => {
            this.canvas.requestPointerLock();
        });

        document.addEventListener("mousemove", (event) => {
            if (document.pointerLockElement === this.canvas) {
                this.mouseX += event.movementX;
                this.mouseY += event.movementY;
            }
        });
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
}