/// © Copyright by Nechi. All rights reserved.

import * as THREE from "three";

export default class Enemy {
    constructor(scene, position, physics) {
        this.scene = scene;
        this.physics = physics;

        this.health = 100;
        this.maxHealth = 100;

        this.speed = 2.2;

        this.attackDistance = 1.5;
        this.attackCooldown = 0;
        this.attackRate = 1.2;

        this.destroyed = false;
        this.walkTime = Math.random() * 10;

        // Physics
        const RAPIER = physics.RAPIER;
        const world = physics.world;

        this.physicsBody = world.createRigidBody(
            RAPIER.RigidBodyDesc
                .kinematicPositionBased()
                .setTranslation(position[0], 0.4, position[2])
        );

        this.collider = world.createCollider(
            RAPIER.ColliderDesc
                .capsule(0.55, 0.35)
                .setFriction(0),
            this.physicsBody
        );

        this.controller = world.createCharacterController(0.01);
        this.controller.enableSnapToGround(0.2);
        this.controller.setMaxSlopeClimbAngle(Math.PI / 4);

        // Visual model
        this.group = new THREE.Group();
        this.syncPosition();

        const skin = new THREE.MeshStandardMaterial({
            color: 0xb77d61,
            roughness: 0.85
        });

        const clothes = new THREE.MeshStandardMaterial({
            color: 0x263b55,
            roughness: 0.9
        });

        const armor = new THREE.MeshStandardMaterial({
            color: 0x9c382d,
            roughness: 0.7
        });

        const dark = new THREE.MeshStandardMaterial({
            color: 0x18202b,
            roughness: 0.8
        });

        const eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0xff5533,
            emissive: 0xff2200,
            emissiveIntensity: 1.5
        });

        // Torso
        this.body = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.8, 0.36),
            clothes
        );

        this.body.position.y = 0.85;
        this.body.userData.target = this;
        this.group.add(this.body);

        // Chest armor
        const chest = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.28, 0.39),
            armor
        );

        chest.position.set(0, 1.02, 0);
        this.group.add(chest);

        // Head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.23, 8, 6),
            skin
        );

        head.position.y = 1.48;
        this.group.add(head);

        // Helmet
        const helmet = new THREE.Mesh(
            new THREE.BoxGeometry(0.49, 0.17, 0.48),
            dark
        );

        helmet.position.y = 1.65;
        this.group.add(helmet);

        // Eyes
        const eyes = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.045, 0.035),
            eyeMaterial
        );

        eyes.position.set(0, 1.49, 0.225);
        this.group.add(eyes);

        // Arms
        this.leftArm = this.createLimb(
            0.13, 0.48, skin
        );

        this.rightArm = this.createLimb(
            0.13, 0.48, skin
        );

        this.leftArm.position.set(-0.42, 1.12, 0);
        this.rightArm.position.set(0.42, 1.12, 0);

        this.group.add(this.leftArm, this.rightArm);

        // Legs
        this.leftLeg = this.createLimb(
            0.16, 0.55, dark
        );

        this.rightLeg = this.createLimb(
            0.16, 0.55, dark
        );

        this.leftLeg.position.set(-0.18, 0.48, 0);
        this.rightLeg.position.set(0.18, 0.48, 0);

        this.group.add(this.leftLeg, this.rightLeg);
        this.group.traverse((object) => {
            if (object.isMesh) object.userData.target = this;
        });

        scene.add(this.group);
    }

    createLimb(radius, length, material) {
        const pivot = new THREE.Group();

        const mesh = new THREE.Mesh(
            new THREE.CapsuleGeometry(radius, length, 3, 6),
            material
        );

        mesh.position.y = -length * 0.5;
        pivot.add(mesh);

        return pivot;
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

        let moving = false;

        if (distance > this.attackDistance) {
            moving = true;

            const desiredMovement = {
                x: direction.x * this.speed * delta,
                y: 0,
                z: direction.z * this.speed * delta
            };

            this.controller.computeColliderMovement(
                this.collider,
                desiredMovement
            );

            const movement = this.controller.computedMovement();
            const current = this.physicsBody.translation();

            this.physicsBody.setNextKinematicTranslation({
                x: current.x + movement.x,
                y: current.y + movement.y,
                z: current.z + movement.z
            });
        } else if (this.attackCooldown <= 0) {
            this.attackCooldown = this.attackRate;

            if (onAttack) onAttack(10);
        }

        // Walking animation
        if (moving) {
            this.walkTime += delta * 8;

            const swing = Math.sin(this.walkTime) * 0.55;

            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;

            this.leftArm.rotation.x = -swing * 0.7;
            this.rightArm.rotation.x = swing * 0.7;
        } else {
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
            this.leftArm.rotation.x = 0;
            this.rightArm.rotation.x = 0;
        }
    }

    syncPosition() {
        if (!this.physicsBody || !this.group) return;

        const position = this.physicsBody.translation();

        this.group.position.set(
            position.x,
            position.y,
            position.z
        );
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
        if (this.destroyed) return;

        this.destroyed = true;

        this.scene.remove(this.group);

        if (this.controller) {
            this.controller.free();
            this.controller = null;
        }

        this.physics.world.removeRigidBody(this.physicsBody);
        this.physicsBody = null;
        this.collider = null;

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
