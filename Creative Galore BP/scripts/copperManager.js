// This file was modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system, Direction, MolangVariableMap } from "@minecraft/server";

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe((eventData) => {
    // register a custom component for the block behavior on random tick (aging)
    eventData.blockComponentRegistry.registerCustomComponent("terra:copper_aging", {
        onRandomTick(e) {
            // destructure event data for easier access
            const { block } = e;
            if (Math.random() >= 0.3) return; // ~30% chance to age the copper
            system.runTimeout(() => { // runs the whole thing after a 1-tick delay
                const ageBit = block.permutation.getState("terra:age_bit");
                const newState = ageBit + 1;
                block.setPermutation(block.permutation.withState("terra:age_bit", newState));
            }, 1);
        }
    });
    // register a custom component for the block behavior on player interact (waxing & stripping)
    eventData.blockComponentRegistry.registerCustomComponent("terra:copper_manager", {
        onPlayerInteract(e) {
            // destructure event data for easier access
            const { block, player } = e;
            if (block.hasTag("terra:copper") && !player.isSneaking) {
                const equipment = player.getComponent("equippable");
                const selectedItem = equipment.getEquipment("Mainhand");
                if (!selectedItem) return;
                if (selectedItem.hasTag("minecraft:is_axe")) {
                    stripCopper(block, player);
                } else if (selectedItem.typeId === "minecraft:honeycomb") {
                    waxCopper(block, player);
                }
            }
        }
    });
});
/** *NOTE FROM HEAVENLY:
 * 
 * everything here seems to be inside`system.runTimeout()`so the game waits 1 tick to run the code. */
function waxCopper(block, player) {
    const waxBit = block.permutation.getState("terra:wax_bit");
    if (waxBit) return;
    system.runTimeout(() => {
        block.setPermutation(block.permutation.withState("terra:wax_bit", 1));
        player.playSound("copper.wax.on");
        spawnWaxParticles(block, false);
        decrementStack(player, player.selectedSlotIndex);
    }, 1);
}
/** *NOTE FROM HEAVENLY:
 * 
 * everything here seems to be inside`system.runTimeout()`so the game waits 1 tick to run the code. */
function stripCopper(block, player) {
    system.runTimeout(() => {
        const inventory = player.getComponent("inventory");
        const selectedItem = inventory.container.getItem(player.selectedSlotIndex);
        const waxBit = block.permutation.getState("terra:wax_bit");
        const ageBit = block.permutation.getState("terra:age_bit");
        if (waxBit) {
            applyDurabilityDamage(
                player,
                selectedItem,
                inventory,
                player.selectedSlotIndex
            );
            block.setPermutation(block.permutation.withState("terra:wax_bit", 0));
            player.playSound("copper.wax.off");
            spawnWaxParticles(block, true);
        } else if (ageBit > 0) {
            applyDurabilityDamage(
                player,
                selectedItem,
                inventory,
                player.selectedSlotIndex
            );
            block.setPermutation(
                block.permutation.withState("terra:age_bit", ageBit - 1)
            );
            spawnWaxParticles(block, true);
        }
    }, 1);
}
function spawnWaxParticles(block, strip) {
    for (let direction in Direction) {
        let count = Math.floor(Math.random() * 2) + 3;
        let randomVelocity = {
            x: nextDouble(-0.5, 0.5),
            y: nextDouble(-0.5, 0.5),
            z: nextDouble(-0.5, 0.5),
        };
        for (let b = 0; b < count; b++) {
            spawnParticle(
                block.dimension,
                block.location,
                "minecraft:wax_particle",
                direction,
                randomVelocity,
                0.5,
                strip
            );
        }
    }
}

function nextDouble(min, max) {
    if (min >= max) return min;

    return Math.random() * (max - min) + min;
}

function vectorOfCenter(vector) {
    return { x: vector.x + 0.5, y: vector.y + 0.5, z: vector.z + 0.5 };
}

function directionToVector3(direction) {
    switch (direction) {
        case Direction.Down:
            return { x: 0, y: -1, z: 0 };
        case Direction.Up:
            return { x: 0, y: 1, z: 0 };
        case Direction.North:
            return { x: 0, y: 0, z: -1 };
        case Direction.South:
            return { x: 0, y: 0, z: 1 };
        case Direction.West:
            return { x: -1, y: 0, z: 0 };
        case Direction.East:
            return { x: 1, y: 0, z: 0 };
    }
}

function spawnParticle(
    dimension,
    blockPosition,
    effect,
    direction,
    velocity,
    offsetMultiplier,
    strip
) {
    let vector = vectorOfCenter(blockPosition);
    let { x, y, z } = directionToVector3(direction);
    let worldX =
        vector.x + (x == 0 ? nextDouble(-0.5, 0.5) : x * offsetMultiplier);
    let worldY =
        vector.y + (y == 0 ? nextDouble(-0.5, 0.5) : y * offsetMultiplier);
    let worldZ =
        vector.z + (z == 0 ? nextDouble(-0.5, 0.5) : z * offsetMultiplier);
    let particleVelocityX = x == 0 ? velocity.x : 0;
    let particleVelocityY = y == 0 ? velocity.y : 0;
    let particleVelocityZ = z == 0 ? velocity.z : 0;
    let molang = new MolangVariableMap();
    molang.setColorRGB("variable.color", {
        red: strip ? 1.0 : 0.91,
        green: strip ? 1.0 : 0.55,
        blue: strip ? 1.0 : 0.08,
    });
    molang.setVector3("variable.direction", {
        x: (particleVelocityX * 0.01) / 2.0,
        y: particleVelocityY * 0.01,
        z: (particleVelocityZ * 0.01) / 2.0,
    });
    dimension.spawnParticle(effect, { x: worldX, y: worldY, z: worldZ }, molang);
}

function decrementStack(player, slot) {
    if (player.getGameMode() === "creative") return;
    const inventory = player.getComponent("inventory");
    const selectedBlock = inventory.container.getItem(slot);
    if (!selectedBlock) return;
    const currentStack = selectedBlock.amount;
    if (currentStack > 1) {
        selectedBlock.amount = currentStack - 1;
        inventory.container.setItem(slot, selectedBlock);
    } else {
        inventory.container.setItem(slot, undefined);
    }
}

function applyDurabilityDamage(player, item, inventory, slotIndex) {
    const durabilityComponent = item.getComponent("minecraft:durability");
    if (durabilityComponent) {
        const { unbreakingLevel } = getRelevantEnchantments(item);

        if (Math.random() < 1 / (unbreakingLevel + 1)) {
            const newDamage = durabilityComponent.damage + 1;
            if (newDamage >= durabilityComponent.maxDurability) {
                inventory.container.setItem(slotIndex, undefined);
                player.playSound("random.break");
            } else {
                durabilityComponent.damage = newDamage;
                inventory.container.setItem(slotIndex, item);
            }
        }
    }
}

function getRelevantEnchantments(item) {
    let unbreakingLevel = 0;

    try {
        const enchantableComponent = item.getComponent("minecraft:enchantable");
        if (enchantableComponent) {
            const enchantments = enchantableComponent.getEnchantments();
            for (const enchant of enchantments) {
                if (enchant.type.id === "unbreaking") {
                    unbreakingLevel = enchant.level;
                }
            }
        }
    } catch (error) { }
    return { unbreakingLevel };
}
