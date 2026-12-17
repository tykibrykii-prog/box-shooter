/// © Copyright by Nechi. All rights reserved.

import RAPIER from "@dimforge/rapier3d-compat";

export default class PhysicsWorld {
    constructor() {
        this.RAPIER = RAPIER;
        this.world = null;
    }

    async initialize() {
        await RAPIER.init();

        this.world = new RAPIER.World({
            x: 0,
            y: -9.81,
            z: 0
        });

        this.createGround();
        this.createObstacles();
        this.createWalls();
    }

    createGround() {
        const body = this.world.createRigidBody(
            this.RAPIER.RigidBodyDesc.fixed()
                .setTranslation(0, -0.6, 0)
        );

        this.world.createCollider(
            this.RAPIER.ColliderDesc
                .cuboid(30, 0.1, 30)
                .setFriction(0.8),
            body
        );
    }

    createBox(x, y, z, sx, sy, sz) {
        const body = this.world.createRigidBody(
            this.RAPIER.RigidBodyDesc.fixed()
                .setTranslation(x, y, z)
        );

        const collider = this.RAPIER.ColliderDesc
            .cuboid(sx / 2, sy / 2, sz / 2)
            .setFriction(0.7);

        this.world.createCollider(collider, body);
    }

    createObstacles() {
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

        for (const obstacle of obstacles) {
            this.createBox(...obstacle);
        }
    }

    createWalls() {
        this.createBox(0, 2, -30, 60, 4, 1);
        this.createBox(0, 2, 30, 60, 4, 1);

        this.createBox(-30, 2, 0, 1, 4, 60);
        this.createBox(30, 2, 0, 1, 4, 60);
    }

    step(delta) {
        if (!this.world) return;

        const timestep = Number.isFinite(delta)
            ? Math.min(Math.max(delta, 1 / 240), 1 / 30)
            : 1 / 60;

        this.world.timestep = timestep;
        this.world.step();
    }
}
