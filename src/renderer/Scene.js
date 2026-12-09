
import * as THREE from "three";

export default class Scene {
    constructor() {
        this.scene = new THREE.Scene();

        this.scene.background = new THREE.Color(0x080b12);
        this.scene.fog = new THREE.Fog(0x080b12, 25, 85);

        this.createLights();
        this.createFloor();
        this.createObjects();
    }

    createLights() {
        const ambient = new THREE.HemisphereLight(
            0xffffff,
            0x303040,
            2
        );

        this.scene.add(ambient);

        const directional = new THREE.DirectionalLight(
            0xffffff,
            2.5
        );

        directional.position.set(10, 20, 10);
        this.scene.add(directional);
    }

    createFloor() {
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(60, 60),
            new THREE.MeshStandardMaterial({
                color: 0x252b38,
                roughness: 0.95
            })
        );

        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.5;

        this.scene.add(floor);

        const grid = new THREE.GridHelper(
            60,
            60,
            0x536078,
            0x30394a
        );

        grid.position.y = -0.49;
        this.scene.add(grid);
    }

    createObjects() {
        const obstacles = [
            [0, 0.5, 0, 2, 2, 2],
            [5, 0.5, -5, 2, 2, 2],
            [-5, 0.5, -5, 2, 2, 2],
            [5, 0.5, 5, 2, 2, 2],
            [-5, 0.5, 5, 2, 2, 2],

            [0, 0.5, -12, 5, 1, 1],
            [0, 0.5, 12, 5, 1, 1],

            [-12, 0.5, 0, 1, 1, 5],
            [12, 0.5, 0, 1, 1, 5],

            [-15, 0.5, -12, 4, 1, 1],
            [15, 0.5, 12, 4, 1, 1],

            [-18, 0.5, 5, 2, 2, 2],
            [18, 0.5, -5, 2, 2, 2],

            [-8, 0.5, 19, 3, 1, 1],
            [8, 0.5, -19, 3, 1, 1]
        ];

        const material = new THREE.MeshStandardMaterial({
            color: 0x566174,
            roughness: 0.8
        });

        for (const [x, y, z, sx, sy, sz] of obstacles) {
            const box = new THREE.Mesh(
                new THREE.BoxGeometry(sx, sy, sz),
                material
            );

            box.position.set(x, y, z);
            this.scene.add(box);
        }

        // Outer walls
        const wallMaterial = new THREE.MeshStandardMaterial({
            color: 0x303a4c,
            roughness: 0.9
        });

        const walls = [
            [0, 2, -30, 60, 4, 1],
            [0, 2, 30, 60, 4, 1],
            [-30, 2, 0, 1, 4, 60],
            [30, 2, 0, 1, 4, 60]
        ];

        for (const [x, y, z, sx, sy, sz] of walls) {
            const wall = new THREE.Mesh(
                new THREE.BoxGeometry(sx, sy, sz),
                wallMaterial
            );

            wall.position.set(x, y, z);
            this.scene.add(wall);
        }
    }
}
