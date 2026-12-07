
import * as THREE from "three";

export default class ViewWeapon {
    constructor(camera) {
        this.camera = camera;

        this.group = new THREE.Group();

        const dark = new THREE.MeshStandardMaterial({
            color: 0x202b3b,
            metalness: 0.7,
            roughness: 0.3
        });

        const metal = new THREE.MeshStandardMaterial({
            color: 0x52647a,
            metalness: 0.8,
            roughness: 0.25
        });

        const energy = new THREE.MeshStandardMaterial({
            color: 0x00cfff,
            emissive: 0x0077ff,
            emissiveIntensity: 2
        });

        // Main body
        this.addBox(
            0.22, 0.17, 0.48,
            0, 0, 0,
            dark
        );

        // Upper barrel
        this.addBox(
            0.12, 0.09, 0.38,
            0, 0.11, -0.32,
            metal
        );

        // Front energy core
        this.addBox(
            0.08, 0.07, 0.035,
            0, 0.11, -0.52,
            energy
        );

        // Side panels
        for (const side of [-1, 1]) {
            this.addBox(
                0.035, 0.09, 0.27,
                side * 0.125, 0.015, -0.03,
                metal
            );
        }

        // Grip
        this.addBox(
            0.13, 0.25, 0.15,
            0, -0.19, 0.13,
            dark
        );

        // Energy indicator
        this.addBox(
            0.04, 0.035, 0.12,
            0, 0.105, 0.12,
            energy
        );

        this.group.position.set(
            0.34,
            -0.28,
            -0.65
        );

        this.group.rotation.x = -0.04;

        this.camera.add(this.group);
    }

    addBox(width, height, depth, x, y, z, material) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            material
        );

        mesh.position.set(x, y, z);

        this.group.add(mesh);
    }
}
