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
    }

    createGround() {
        const bodyDesc = this.RAPIER.RigidBodyDesc.fixed()
            .setTranslation(0, -0.6, 0);

        const body = this.world.createRigidBody(bodyDesc);

        const collider = this.RAPIER.ColliderDesc
            .cuboid(100, 0.1, 100)
            .setFriction(0.8);

        this.world.createCollider(collider, body);
    }

    createObstacles() {
        const positions = [
            [0, 0.5, 0],
            [5, 0.5, -5],
            [-5, 0.5, -5],
            [5, 0.5, 5],
            [-5, 0.5, 5]
        ];

        for (const [x, y, z] of positions) {
            const bodyDesc = this.RAPIER.RigidBodyDesc.fixed()
                .setTranslation(x, y, z);

            const body = this.world.createRigidBody(bodyDesc);

            const collider = this.RAPIER.ColliderDesc
                .cuboid(1, 1, 1)
                .setFriction(0.7);

            this.world.createCollider(collider, body);
        }
    }

    step(delta) {
        if (!this.world) return;

        this.world.timestep = delta;
        this.world.step();
    }
}