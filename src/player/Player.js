/// © Copyright by Nechi. All rights reserved.

export default class Player {
    constructor(camera, input, physics) {
        this.camera = camera;
        this.input = input;
        this.physics = physics;

        this.canJump = false;

        this.speed = 6;
        this.sprintSpeed = 10;
        this.sensitivity = 0.002;

        this.jumpForce = 5.5;
        this.verticalVelocity = 0;

        this.yaw = 0;
        this.pitch = 0;

        this.body = null;
        this.collider = null;
        this.controller = null;
    }

    initialize() {
        const RAPIER = this.physics.RAPIER;
        const world = this.physics.world;

        const bodyDesc = RAPIER.RigidBodyDesc
            .kinematicPositionBased()
            .setTranslation(0, 0.4, 8);

        this.body = world.createRigidBody(bodyDesc);

        const colliderDesc = RAPIER.ColliderDesc
            .capsule(0.55, 0.35)
            .setFriction(0);

        this.collider = world.createCollider(
            colliderDesc,
            this.body
        );

        this.controller = world.createCharacterController(0.01);

        this.controller.enableSnapToGround(0.2);
        this.controller.setMaxSlopeClimbAngle(Math.PI / 4);

        this.camera.rotation.order = "YXZ";
        this.syncPosition();
    }

    update(delta) {
        this.updateLook();
        this.updateMovement(delta);
    }

    prepareMovement(delta) {
        this.updateMovement(delta);
    }

    reset() {
        if (!this.body) return;

        this.verticalVelocity = 0;
        this.canJump = false;
        this.yaw = 0;
        this.pitch = 0;
        this.camera.rotation.set(0, 0, 0, "YXZ");
        this.body.setTranslation({ x: 0, y: 0.4, z: 8 }, true);
        this.body.setNextKinematicTranslation({ x: 0, y: 0.4, z: 8 });
        this.syncPosition();
    }

    updateLook() {
        const mouse = this.input.consumeMouse();

        this.yaw -= mouse.x * this.sensitivity;
        this.pitch -= mouse.y * this.sensitivity;

        const limit = Math.PI / 2 - 0.01;

        this.pitch = Math.max(
            -limit,
            Math.min(limit, this.pitch)
        );

        this.camera.rotation.set(
            this.pitch,
            this.yaw,
            0,
            "YXZ"
        );
    }

    updateMovement(delta) {
        let forward = 0;
        let right = 0;

        if (this.input.isDown("KeyW")) forward += 1;
        if (this.input.isDown("KeyS")) forward -= 1;

        if (this.input.isDown("KeyD")) right += 1;
        if (this.input.isDown("KeyA")) right -= 1;

        forward += this.input.touchAxes.forward;
        right += this.input.touchAxes.right;

        const length = Math.hypot(forward, right);

        if (length > 0) {
            forward /= length;
            right /= length;
        }

        const speed = this.input.isDown("ShiftLeft")
            ? this.sprintSpeed
            : this.speed;

        const movementX =
            -Math.sin(this.yaw) * forward +
            Math.cos(this.yaw) * right;

        const movementZ =
            -Math.cos(this.yaw) * forward -
            Math.sin(this.yaw) * right;

        const grounded = this.controller.computedGrounded();

        const jumpPressed = this.input.consumePressed("Space");

        if (grounded && this.verticalVelocity <= 0) {
            this.verticalVelocity = 0;
            this.canJump = true;
        }

        if (this.canJump && jumpPressed) {
            this.verticalVelocity = this.jumpForce;
            this.canJump = false;
        }

        this.verticalVelocity -= 9.81 * delta;

        const desiredMovement = {
            x: movementX * speed * delta,
            y: this.verticalVelocity * delta,
            z: movementZ * speed * delta
        };

        this.controller.computeColliderMovement(
            this.collider,
            desiredMovement
        );

        const actualMovement = this.controller.computedMovement();
        const currentPosition = this.body.translation();

        const nextPosition = {
            x: currentPosition.x + actualMovement.x,
            y: currentPosition.y + actualMovement.y,
            z: currentPosition.z + actualMovement.z
        };

        if (
            this.controller.computedGrounded() &&
            this.verticalVelocity < 0
        ) {
            this.verticalVelocity = 0;
        }

        this.body.setNextKinematicTranslation(nextPosition);
    }

    syncPosition() {
        if (!this.body) return;

        const position = this.body.translation();

        this.camera.position.set(
            position.x,
            position.y + 0.65,
            position.z
        );
    }
}
