import Renderer from "../renderer/Renderer.js";
import Scene from "../renderer/Scene.js";
import Camera from "../renderer/Camera.js";

import Input from "../player/Input.js";
import Player from "../player/Player.js";
import PhysicsWorld from "../physics/PhysicsWorld.js";

import Weapon from "../gameplay/Weapon.js";
import Target from "../gameplay/Target.js";
import DamageSystem from "../gameplay/DamageSystem.js";

import Menu from "../ui/Menu.js";

import Enemy from "../gameplay/Enemy.js";
import ViewWeapon from "../gameplay/ViewWeapon.js";

export default class Game {
    constructor() {
        this.container = document.querySelector("#app");

        this.renderer = new Renderer(this.container);
        this.world = new Scene();
        this.camera = new Camera();

        this.viewWeapon = new ViewWeapon(this.camera.camera);

        this.physics = new PhysicsWorld();

        this.input = new Input(
            this.renderer.renderer.domElement
        );

        this.player = new Player(
            this.camera.camera,
            this.input,
            this.physics
        );

        this.weapon = new Weapon(this.camera.camera);
        this.damageSystem = new DamageSystem();

        this.state = "MENU";
        this.hits = 0;
        this.volume = 0.8;

        // Targets
        this.targets = [];

        // Enemies
        this.enemies = [];

        const positions = [
            [0, 0, -12],
            [5, 0, -15],
            [-5, 0, -18],
            [9, 0, -22],
            [-9, 0, -25]
        ];

        for (const position of positions) {
            const enemy = new Enemy(
                this.world.scene,
                position
            );

            this.enemies.push(enemy);
            this.weapon.addTarget(enemy.body);
        }

        // HUD
        this.fpsElement = document.createElement("div");
        this.fpsElement.id = "fps";
        document.body.appendChild(this.fpsElement);

        this.crosshair = document.createElement("div");
        this.crosshair.id = "crosshair";
        document.body.appendChild(this.crosshair);

        this.hitCounter = document.createElement("div");
        this.hitCounter.style.position = "fixed";
        this.hitCounter.style.top = "40px";
        this.hitCounter.style.left = "15px";
        this.hitCounter.style.color = "white";
        this.hitCounter.style.fontFamily = "monospace";
        this.hitCounter.textContent = "HITS: 0";
        document.body.appendChild(this.hitCounter);

        // Health HUD
        this.health = 100;

        this.healthElement = document.createElement("div");
        this.healthElement.id = "health-hud";
        this.healthElement.textContent = "HEALTH: 100";
        document.body.appendChild(this.healthElement);

        // Ammo HUD
        this.ammoElement = document.createElement("div");
        this.ammoElement.id = "ammo-hud";
        document.body.appendChild(this.ammoElement);

        this.updateAmmoHUD();

        // Hide HUD initially
        this.setHUDVisible(false);

        // Menu
        this.menu = new Menu({
            onPlay: () => this.startPlaying(),
            onResume: () => this.resumePlaying(),
            onMainMenu: () => this.returnToMenu(),

            onSensitivity: (value) => {
                this.player.sensitivity = value;
            },

            onVolume: (value) => {
                this.volume = value;
            }
        });

        // Weapon hit callback
        this.weapon.onHit = (object, point, damage) => {
            const target = object.userData.target;

            if (!target || target.destroyed) return;

            const destroyed = this.damageSystem.applyDamage(
                target,
                damage
            );

            if (destroyed) {
                this.weapon.removeTarget(object);

                this.hits++;

                this.hitCounter.textContent =
                    `DESTROYED: ${this.hits}`;
            }
        };

        this.weapon.onAmmoChanged = () => {
            this.updateAmmoHUD();
        };

        // Shooting
        this.input.canvas.addEventListener(
            "mousedown",
            (event) => {
                if (
                    this.state === "PLAYING" &&
                    event.button === 0 &&
                    document.pointerLockElement === this.input.canvas
                ) {
                    this.weapon.shoot();
                }
            }
        );

        // Escape / Pointer Lock
        document.addEventListener(
            "pointerlockchange",
            () => {
                if (
                    this.state === "PLAYING" &&
                    document.pointerLockElement !== this.input.canvas
                ) {
                    this.pause();
                }
            }
        );

        // Resize
        window.addEventListener("resize", () => {
            this.renderer.resize(
                window.innerWidth,
                window.innerHeight
            );

            this.camera.resize(
                window.innerWidth,
                window.innerHeight
            );
        });

        // FPS
        this.lastTime = 0;
        this.frames = 0;
        this.fpsTime = 0;
    }

    setHUDVisible(visible) {
        const display = visible ? "block" : "none";

        this.fpsElement.style.display = display;
        this.crosshair.style.display = display;
        this.hitCounter.style.display = display;
        this.healthElement.style.display = display;
        this.ammoElement.style.display = display;
    }

    async start() {
        try {
            await this.physics.initialize();

            this.player.initialize();

            requestAnimationFrame(this.loop.bind(this));
        } catch (error) {
            console.error("Game initialization failed:", error);
            this.fpsElement.textContent =
                "Physics initialization failed";
        }
    }

    startPlaying() {
        this.state = "PLAYING";

        this.menu.hide();
        this.setHUDVisible(true);

        this.renderer.renderer.domElement.requestPointerLock();
    }

    resumePlaying() {
        this.startPlaying();
    }

    pause() {
        if (this.state !== "PLAYING") return;

        this.state = "PAUSED";

        this.menu.showPause();
        this.setHUDVisible(false);
    }

    returnToMenu() {
        this.state = "MENU";

        this.menu.showMain();
        this.setHUDVisible(false);
    }

    loop(time) {
        const delta = Math.min(
            (time - this.lastTime) / 1000,
            0.05
        );

        this.lastTime = time;

        if (this.state === "PLAYING") {
            this.update(delta);
        }

        this.renderer.render(
            this.world.scene,
            this.camera.camera
        );

        if (this.state === "PLAYING") {
            this.updateFPS(time);
        }

        requestAnimationFrame(this.loop.bind(this));
    }

    update(delta) {
        this.player.update(delta);

        if (this.input.consumePressed("KeyR")) {
            this.weapon.reload();
        }

        this.weapon.update(delta);
    }

    updateAmmoHUD() {
        if (!this.ammoElement) return;

        if (this.weapon.isReloading) {
            this.ammoElement.textContent = "RELOADING...";
            return;
        }

        this.ammoElement.textContent =
            `${this.weapon.ammo} / ${this.weapon.reserveAmmo}`;
    }

    updateFPS(time) {
        this.frames++;

        if (time - this.fpsTime >= 500) {
            const fps = Math.round(
                this.frames * 1000 /
                (time - this.fpsTime)
            );

            this.fpsElement.textContent = `FPS: ${fps}`;

            this.frames = 0;
            this.fpsTime = time;
        }
    }
}