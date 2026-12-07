
import * as THREE from "three";

export default class Enemy {
    constructor(scene, position) {
        this.scene = scene;

        this.health = 100;
        this.maxHealth = 100;
        this.speed = 2.2;

        this.attackDistance = 1.5;
        this.attackCooldown = 0;
        this.attackRate = 1.2;

        this.destroyed = false;

        this.group = new THREE.Group();
        this.group.position.set(...position);

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xd94b35,
            roughness: 0.7
        });

        const darkMaterial = new THREE.MeshStandardMaterial({
            color: 0x252d3b
        });

        const eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0xff5a36,
            emissive: 0xff2200,
            emissiveIntensity: 2
        });

        // Main body
        const bodyGeometry = new THREE.CapsuleGeometry(
            0.4,
            0.85,
            4,
            8
        );

        this.body = new THREE.Mesh(
            bodyGeometry,
            bodyMaterial
        );

        this.body.position.y = 0.9;
        this.body.userData.target = this;

        this.group.add(this.body);

        // Head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 0.45, 0.45),
            darkMaterial
        );

        head.position.y = 1.65;
        this.group.add(head);

        // Eyes
        const eyes = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.07, 0.04),
            eyeMaterial
        );

        eyes.position.set(0, 1.68, -0.235);
        this.group.add(eyes);

        // Shoulders
        for (const side of [-1, 1]) {
            const shoulder = new THREE.Mesh(
                new THREE.BoxGeometry(0.25, 0.35, 0.3),
                darkMaterial
            );

            shoulder.position.set(
                side * 0.5,
                1.15,
                0
            );

            this.group.add(shoulder);
        }

        scene.add(this.group);
    }

    update(playerPosition, delta, onAttack) {
        if (this.destroyed) return;

        this.attackCooldown = Math.max(
            0,
            this.attackCooldown - delta
        );

        const direction = new THREE.Vector3(
            playerPosition.x - this.group.position.x,
            0,
            playerPosition.z - this.group.position.z
        );

        const distance = direction.length();

        if (distance > 0.001) {
            direction.normalize();

            this.group.rotation.y = Math.atan2(
                direction.x,
                direction.z
            );
        }

        if (distance > this.attackDistance) {
            this.group.position.addScaledVector(
                direction,
                this.speed * delta
            );
        } else if (this.attackCooldown <= 0) {
            this.attackCooldown = this.attackRate;

            if (onAttack) {
                onAttack(10);
            }
        }
    }

    takeDamage(amount) {
        if (this.destroyed) return false;

        this.health -= amount;

        if (this.health <= 0) {
            this.destroy();
            return true;
        }

        return false;
    }

    destroy() {
        this.destroyed = true;

        this.scene.remove(this.group);

        this.group.traverse((object) => {
            if (!object.isMesh) return;

            object.geometry.dispose();

            if (Array.isArray(object.material)) {
                object.material.forEach(material => material.dispose());
            } else {
                object.material.dispose();
            }
        });
    }
}
