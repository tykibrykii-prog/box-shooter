/// © Copyright by Nechi. All rights reserved.

import * as THREE from "three";

export default class Weapon {
    constructor(camera) {
        this.camera = camera;

        this.raycaster = new THREE.Raycaster();
        this.raycaster.far = 100;

        this.targets = [];

        this.cooldown = 0;
        this.fireRate = 0.2;

        this.damage = 35;

        // Ammunition
        this.magazineSize = 12;
        this.ammo = 12;
        this.reserveAmmo = 60;

        // Reload
        this.reloadTime = 1.5;
        this.reloadTimer = 0;
        this.isReloading = false;

        this.onHit = null;
        this.onAmmoChanged = null;
    }

    addTarget(object) {
        this.targets.push(object);
    }

    removeTarget(object) {
        this.targets = this.targets.filter(
            target => target !== object
        );
    }

    update(delta) {
        this.cooldown = Math.max(
            0,
            this.cooldown - delta
        );

        if (this.isReloading) {
            this.reloadTimer -= delta;

            if (this.reloadTimer <= 0) {
                this.finishReload();
            }
        }
    }

    shoot() {
        if (this.isReloading || this.cooldown > 0) return;
        if (this.ammo <= 0) return;

        this.cooldown = this.fireRate;
        this.ammo--;

        this.notifyAmmoChanged();

        this.raycaster.setFromCamera(
            new THREE.Vector2(0, 0),
            this.camera
        );

        const hits = this.raycaster.intersectObjects(
            this.targets,
            true
        );

        if (hits.length === 0) return;

        if (this.onHit) {
            this.onHit(
                hits[0].object,
                hits[0].point,
                this.damage
            );
        }
    }

    reload() {
        if (this.isReloading) return false;
        if (this.ammo >= this.magazineSize) return false;
        if (this.reserveAmmo <= 0) return false;

        this.isReloading = true;
        this.reloadTimer = this.reloadTime;

        this.notifyAmmoChanged();

        return true;
    }

    finishReload() {
        const needed = this.magazineSize - this.ammo;
        const transferred = Math.min(
            needed,
            this.reserveAmmo
        );

        this.ammo += transferred;
        this.reserveAmmo -= transferred;

        this.isReloading = false;
        this.reloadTimer = 0;

        this.notifyAmmoChanged();
    }

    reset() {
        this.cooldown = 0;
        this.ammo = this.magazineSize;
        this.reserveAmmo = 60;
        this.reloadTimer = 0;
        this.isReloading = false;
        this.notifyAmmoChanged();
    }

    notifyAmmoChanged() {
        if (this.onAmmoChanged) {
            this.onAmmoChanged();
        }
    }
}
