/// © Copyright by Nechi. All rights reserved.

import * as THREE from "three";

export default class Target {
    constructor(scene, position) {
        this.scene = scene;
        this.destroyed = false;

        this.maxHealth = 100;
        this.health = 100;

        this.geometry = new THREE.BoxGeometry(1, 1, 1);

        this.material = new THREE.MeshStandardMaterial({
            color: 0xff5a36,
            roughness: 0.5
        });

        this.mesh = new THREE.Mesh(
            this.geometry,
            this.material
        );

        this.mesh.position.set(...position);
        this.mesh.userData.target = this;

        this.scene.add(this.mesh);

        // Health bar background
        this.barBackground = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 0.12, 0.08),
            new THREE.MeshBasicMaterial({ color: 0x222222 })
        );

        this.barBackground.position.set(
            position[0],
            position[1] + 0.85,
            position[2]
        );

        this.scene.add(this.barBackground);

        // Health bar foreground
        this.barForeground = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.08, 0.1),
            new THREE.MeshBasicMaterial({ color: 0x00ff66 })
        );

        this.barForeground.position.set(
            position[0],
            position[1] + 0.85,
            position[2]
        );

        this.scene.add(this.barForeground);
    }

    takeDamage(amount) {
        if (this.destroyed) return true;

        this.health = Math.max(0, this.health - amount);

        const ratio = this.health / this.maxHealth;

        // Change target color
        if (ratio > 0.6) {
            this.material.color.setHex(0xff5a36);
        } else if (ratio > 0.3) {
            this.material.color.setHex(0xffa500);
        } else {
            this.material.color.setHex(0xff2222);
        }

        // Update health bar
        this.barForeground.scale.x = ratio;

        this.barForeground.position.x =
            this.mesh.position.x - 0.6 * (1 - ratio);

        if (this.health <= 0) {
            this.destroy();
            return true;
        }

        return false;
    }

    destroy() {
        if (this.destroyed) return;

        this.destroyed = true;

        this.scene.remove(this.mesh);
        this.scene.remove(this.barBackground);
        this.scene.remove(this.barForeground);

        this.geometry.dispose();
        this.material.dispose();

        this.barBackground.geometry.dispose();
        this.barBackground.material.dispose();

        this.barForeground.geometry.dispose();
        this.barForeground.material.dispose();
    }
}
