// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // register a custom component named terra:on_shutter_interact for shutter interaction 
    eventData.blockComponentRegistry.registerCustomComponent('terra:on_shutter_interact', {
        // define the behavior when a player interacts with the shutter
        onPlayerInteract: (e) => {
            // destructure event data for easier access
            const { block, dimension } = e;
            const isOpen = block.permutation.getState('terra:open');
            const sound = isOpen ? 'close.wooden_trapdoor' : 'open.wooden_trapdoor';

            block.setPermutation(block.permutation.withState("terra:open", !isOpen));

            dimension.playSound(sound, block.center(), {
                pitch: 0.9,
                volume: 0.9,
            });
        },
        // define if the shutter is flipped when placed
        onPlace: (e) => {
            // destructure event data for easier access
            const { block } = e;

            // cancel the event for small shutters
            if (!block.permutation.getState('terra:shutter_side')) return;

            // get adjacent blocks and main block's cardinal direction
            const north = block.north();
            const east = block.east();
            const south = block.south();
            const west = block.west();
            const cardinalDirection = block?.permutation.getState('minecraft:cardinal_direction');

            // get all states for adjacent blocks
            const northShutter = north.permutation.getAllStates();
            const eastShutter = east.permutation.getAllStates();
            const southShutter = south.permutation.getAllStates();
            const westShutter = west.permutation.getAllStates();

            // if a block on its right side is found, the shutter will be flipped
            // if said block is a shutter, test for the flipped condition first to make pairs
            if (cardinalDirection === 'north') {
                if (east?.typeId != 'minecraft:air') block.permutation.withState('terra:shutter_side', (!eastShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'south') {
                if (west?.typeId != 'minecraft:air') block.permutation.withState('terra:shutter_side', (!westShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'east') {
                if (north?.typeId != 'minecraft:air') block.permutation.withState('terra:shutter_side', (!northShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'west') {
                if (south?.typeId != 'minecraft:air') block.permutation.withState('terra:shutter_side', (!southShutter['terra:shutter_side']) ? 1 : 0)
            };
        }
    });

    // register a custom component named terra:light_interact_events for large lantern interaction 
    eventData.blockComponentRegistry.registerCustomComponent('terra:light_interact_events', {
        // define the behavior when a player interacts with the shutter
        onPlayerInteract: (e) => {
            // destructure event data for easier access
            const { block, dimension } = e;
            const isToggled = block.permutation.getState('terra:toggled');
            const sound = isToggled ? 'random.lever_click' : 'random.lever_click';
            const soundPitch = isToggled ? 0.5 : 0.6;

            block.setPermutation(block.permutation.withState("terra:toggled", !isToggled));

            dimension.playSound(sound, block.center(), {
                pitch: soundPitch,
                volume: 0.3,
            });
        }
    });

    // register a custom component for candle sconce interaction 
    eventData.blockComponentRegistry.registerCustomComponent('terra:candle_sconce_interact_events', {
        // define the behavior when a player interacts with the sconce
        onPlayerInteract: (e) => {
            // destructure event data for easier access
            const { block, player, dimension } = e;
            const perm = block.permutation;
            const equipment = player.getComponent('equippable');
            const selectedItem = equipment.getEquipment(`Mainhand`);
            const faceDirection = perm.getState('minecraft:face_direction');
            // split the block identifier and use only the part after the colon
            const sconceId = block.typeId.split(':')[1];
            const currentStackableCount = perm.getState("terra:stackable");
            const newStackableCount = currentStackableCount + 1;
            if (currentStackableCount === undefined || typeof currentStackableCount !== "number") {
                return;
            }

            // if the player interacts with the sconce with an igniting source AND the candles are off, then they're turned on
            if (selectedItem?.typeId === 'minecraft:flint_and_steel' || selectedItem?.typeId === 'minecraft:fire_charge') {
                block.setPermutation(perm.withState("terra:toggled", true));
                dimension.playSound('fire.ignite', block.center(), { pitch: 1, volume: 0.3, });
            };
            // if the player interacts with the sconce with the matching candle, the stackable count goes up
            if (selectedItem?.typeId === `terra:${sconceId}_item`) {
                // the count of sconces placed on walls is 3, so we prevent further execution of that
                if (currentStackableCount === 2 && (faceDirection === 'north' || 'south' || 'east' || 'west')) {
                    e.cancel = true;
                };
                if (currentStackableCount <= 2) {
                    block.setPermutation(perm.withState("terra:stackable", newStackableCount));
                    dimension.playSound('dig.candle', block.center(), { pitch: 1, volume: 0.3, });
                    // reduces item count if not in creative mode
                    if (player.getGameMode() !== "creative") {
                        if (selectedItem.amount > 1) {
                            selectedItem.amount -= 1;
                            equipment.setEquipment(`Mainhand`, selectedItem);
                        } else if (selectedItem.amount === 1) {
                            equipment.setEquipment(`Mainhand`, undefined); // clear the slot if only 1 item left
                        }
                    }
                }
            };
            // if the player interacts, but the item isn't an igniting source or a candle, then the candle is turned off
            if (!selectedItem) {
                block.setPermutation(perm.withState("terra:toggled", false));
                dimension.playSound('extinguish.candle', block.center(), { pitch: 1, volume: 0.3, });
            };
        }
    });
});