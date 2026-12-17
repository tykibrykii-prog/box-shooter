/// © Copyright by Nechi. All rights reserved.

import * as THREE from "three";

export default class Camera {
    constructor() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            500
        );

        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, 0);
    }

    resize(width, height) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
}