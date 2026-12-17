/// © Copyright by Nechi. All rights reserved.

/// I need to improve this code later


import Renderer from "../renderer/Renderer.js";
import Scene from "../renderer/Scene.js";
import Camera from "../renderer/Camera.js";

import Input from "../player/Input.js";
import Player from "../player/Player.js";
import PhysicsWorld from "../physics/PhysicsWorld.js";

import Weapon from "../gameplay/Weapon.js";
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

        // Enemies
        this.enemies = [];

        this.wave = 1;

        this.waveDelay = 3;
        this.waveTimer = 0;
        this.waveTransition = false;
        this.waveSpawning = false;

        this.baseEnemyCount = 3;
        this.mode = "standard";

        // HUD
        this.fpsElement = document.createElement("div");
        this.fpsElement.id = "fps";
        document.body.appendChild(this.fpsElement);

        this.crosshair = document.createElement("div");
        this.crosshair.id = "crosshair";
        document.body.appendChild(this.crosshair);

        this.hitCounter = document.createElement("div");
        this.hitCounter.style.position = "fixed";
        this.hitCounter.id = "hit-counter";
        this.hitCounter.style.top = "40px";
        this.hitCounter.style.left = "15px";
        this.hitCounter.style.color = "white";
        this.hitCounter.style.fontFamily = "monospace";
        this.hitCounter.textContent = "HITS: 0";
        document.body.appendChild(this.hitCounter);

        // Wave HUD
        this.waveElement = document.createElement("div");
        this.waveElement.id = "wave-hud";
        this.waveElement.textContent = "WAVE: 1";
        document.body.appendChild(this.waveElement);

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
            onMode: (mode) => {
                this.mode = mode;
            },
            getStatistics: () => ({
                kills: this.hits,
                wave: this.wave,
                health: this.health
            }),

            onSensitivity: (value) => {
                this.player.sensitivity = value;
            },

            onVolume: (value) => {
                this.volume = value;
            }
        });

        this.weapon.onHit = (object, point, damage) => {
            const target = object.userData.target;

            if (!target || target.destroyed) return;

            const destroyed = this.damageSystem.applyDamage(
                target,
                damage
            );

            if (destroyed) {
                this.weapon.removeTarget(object);
                this.removeEnemy(target);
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
        this.animationFrame = null;
        this.boundLoop = (time) => this.loop(time);
    }

    setHUDVisible(visible) {
        const display = visible ? "block" : "none";

        this.fpsElement.style.display = display;
        this.crosshair.style.display = display;
        this.hitCounter.style.display = display;
        this.healthElement.style.display = display;
        this.ammoElement.style.display = display;
        this.waveElement.style.display = display;
        this.input.setTouchControlsVisible(visible);
    }

    async start() {
        try {
            await this.physics.initialize();

            this.player.initialize();

            this.animationFrame = requestAnimationFrame(this.boundLoop);
        } catch (error) {
            console.error("Game initialization failed:", error);

            this.fpsElement.textContent =
                "GAME INITIALIZATION FAILED - see console";
            this.fpsElement.style.display = "block";
        }
    }

    startPlaying() {
        if (this.state === "GAME_OVER" || this.state === "MENU") {
            this.resetRun();
        }

        this.state = "PLAYING";

        this.menu.hide();
        this.setHUDVisible(true);

        if (this.input.touchDevice) return;

        try {
            const pointerLockRequest =
                this.renderer.renderer.domElement.requestPointerLock();

            if (pointerLockRequest?.catch) {
                pointerLockRequest.catch((error) => {
                    console.warn("Pointer lock request was denied:", error);
                    this.pause();
                });
            }
        } catch (error) {
            console.error("Pointer lock request failed:", error);
            this.pause();
        }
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
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }

        this.state = "MENU";

        this.menu.showMain();
        this.setHUDVisible(false);
    }

    loop(time) {
        this.animationFrame = requestAnimationFrame(this.boundLoop);

        const elapsed = this.lastTime === 0
            ? 0
            : (time - this.lastTime) / 1000;

        this.lastTime = time;
        const delta = Number.isFinite(elapsed)
            ? Math.min(Math.max(elapsed, 0), 1 / 30)
            : 0;

        if (this.state === "PLAYING") {
            try {
                this.update(delta);
                this.updateFPS(time);
            } catch (error) {
                console.error("Gameplay update failed; pausing the run:", error);
                this.pause();
            }
        }

        try {
            this.renderer.render(
                this.world.scene,
                this.camera.camera
            );
        } catch (error) {
            console.error("Scene rendering failed:", error);
        }
    }

    startWave() {
        if (this.waveSpawning || this.enemies.length > 0) return;

        this.waveSpawning = true;
        const pressure = this.mode === "hardcore" ? 2 : 0;
        const enemyCount = this.baseEnemyCount + this.wave - 1 + pressure;

        this.waveElement.textContent = `WAVE: ${this.wave}`;

        for (let i = 0; i < enemyCount; i++) {
            const angle = (i / enemyCount) * Math.PI * 2;

            const radius = 13 + Math.random() * 5;

            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;

            // Enemy
            const enemy = new Enemy(
                this.world.scene,
                [x, 0, z],
                this.physics
            );

            // Increase difficulty with each wave
            enemy.health = 100 + (this.wave - 1) * 15;
            enemy.maxHealth = enemy.health;

            enemy.speed = Math.min(
                2.2 + (this.wave - 1) * 0.15 + (this.mode === "hardcore" ? 0.5 : 0),
                4.5
            );

            enemy.attackRate = Math.max(
                1.2 - (this.wave - 1) * 0.04,
                0.55
            );

            this.enemies.push(enemy);
            this.weapon.addTarget(enemy.group);
        }

        this.waveTransition = false;
        this.waveSpawning = false;

        console.log(`Wave ${this.wave}: ${enemyCount} enemies`);
    }

    update(delta) {
        if (!Number.isFinite(delta) || delta <= 0) return;

        if (this.input.consumePressed("Escape")) {
            this.pause();
            return;
        }

        this.player.updateLook();
        this.player.prepareMovement(delta);

        if (this.input.isFiring) this.weapon.shoot();

        if (this.input.consumePressed("KeyR")) {
            this.weapon.reload();
        }

        this.weapon.update(delta);

        for (const enemy of this.enemies) {
            enemy.update(
                this.camera.camera.position,
                delta,
                (damage) => this.takePlayerDamage(damage)
            );
        }

        this.physics.step(delta);

        this.player.syncPosition();

        for (const enemy of this.enemies) {
            enemy.syncPosition();
        }

        if (this.state !== "PLAYING") return;

        if (this.enemies.length === 0) {
            if (!this.waveTransition) {
                this.waveTransition = true;
                this.waveTimer = this.waveDelay;
            }

            this.waveTimer -= delta;

            if (this.waveTimer <= 0) {
                this.wave++;
                this.startWave();
            }
        }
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

    removeEnemy(enemy) {
        if (!enemy || !this.enemies.includes(enemy)) return;

        enemy.destroy();
        this.weapon.removeTarget(enemy.group);
        this.enemies = this.enemies.filter((activeEnemy) => activeEnemy !== enemy);

        this.hits++;
        this.hitCounter.textContent = `DESTROYED: ${this.hits}`;
    }

    resetRun() {
        for (const enemy of this.enemies) {
            enemy.destroy();
            this.weapon.removeTarget(enemy.group);
        }

        this.enemies = [];
        this.wave = 1;
        this.waveTimer = 0;
        this.waveTransition = false;
        this.waveSpawning = false;
        this.hits = 0;
        this.hitCounter.textContent = "DESTROYED: 0";
        this.health = 100;
        if (this.mode === "hardcore") this.health = 65;
        this.healthElement.textContent = `HEALTH: ${this.health}`;
        this.player.reset();
        this.weapon.reset();
        this.damageSystem.totalDamage = 0;
        this.startWave();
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

    takePlayerDamage(amount) {
        if (this.state !== "PLAYING") return;

        this.health = Math.max(0, this.health - amount);

        this.healthElement.textContent =
            `HEALTH: ${this.health}`;

        if (this.health <= 0) {
            this.state = "GAME_OVER";
            this.setHUDVisible(false);

            document.exitPointerLock();

            this.menu.showMain(true);
        }
    }
}

