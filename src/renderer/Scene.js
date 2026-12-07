import * as THREE from "three";

export default class Scene {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x080b12);
        this.scene.fog = new THREE.Fog(0x080b12, 20, 100);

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
            2
        );

        directional.position.set(5, 10, 5);
        this.scene.add(directional);
    }

    createFloor() {
        const geometry = new THREE.PlaneGeometry(200, 200);

        const material = new THREE.MeshStandardMaterial({
            color: 0x252b38,
            roughness: 0.9
        });

        const floor = new THREE.Mesh(geometry, material);

        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.5;

        this.scene.add(floor);

        const grid = new THREE.GridHelper(
            200,
            100,
            0x536078,
            0x30394a
        );

        grid.position.y = -0.49;
        this.scene.add(grid);
    }

    createObjects() {
        const geometry = new THREE.BoxGeometry(2, 2, 2);

        const material = new THREE.MeshStandardMaterial({
            color: 0xff5a36,
            roughness: 0.6
        });

        const positions = [
            [0, 0.5, 0],
            [5, 0.5, -5],
            [-5, 0.5, -5],
            [5, 0.5, 5],
            [-5, 0.5, 5]
        ];

        for (const position of positions) {
            const box = new THREE.Mesh(geometry, material);
            box.position.set(...position);
            this.scene.add(box);
        }
    }
}