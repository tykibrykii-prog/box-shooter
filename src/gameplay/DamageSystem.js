/// © Copyright by Nechi. All rights reserved.

export default class DamageSystem {
    constructor() {
        this.totalDamage = 0;
    }

    applyDamage(target, amount) {
        if (!target || target.destroyed) return false;

        const destroyed = target.takeDamage(amount);

        this.totalDamage += amount;

        return destroyed;
    }
}