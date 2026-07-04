// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to be toggled between two states when interacted with.
 * ```json
 * {
 *      "terra:toggleable": {
 *          "start_sound": "open.wooden_trapdoor", // string
 *          "end_sound": "close.wooden_trapdoor", // string
 *          "requires_ignition": false // boolean
 *      }
 * }
 * ```
 * @param { string } start_sound
 * The sound that the block will make when toggled to its enabled state.
 * If omitted, the block will sound like a wooden trapdoor.
 * @param { string } end_sound
 * The sound that the block will make when toggled back.
 * If omitted, the block will repeat the former sound.
 * @param { boolean } requires_ignition
 * The height of the seat from the ground up, accounting as a full block unit.
 * If omitted, the block will be toggled without any equipped item.
 */
const toggleableBlock = {};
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
                if (east.typeId !== 'minecraft:air') block.permutation.withState('terra:shutter_side', (!eastShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'south') {
                if (west.typeId !== 'minecraft:air') block.permutation.withState('terra:shutter_side', (!westShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'east') {
                if (north.typeId !== 'minecraft:air') block.permutation.withState('terra:shutter_side', (!northShutter['terra:shutter_side']) ? 1 : 0)
            };
            if (cardinalDirection === 'west') {
                if (south.typeId !== 'minecraft:air') block.permutation.withState('terra:shutter_side', (!southShutter['terra:shutter_side']) ? 1 : 0)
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

            // if the player interacts with the sconce with an igniting source AND the candles are off, then they're turned on
            if (selectedItem?.typeId === 'minecraft:flint_and_steel' || selectedItem?.typeId === 'minecraft:fire_charge') {
                block.setPermutation(perm.withState("terra:toggled", true));
                dimension.playSound('fire.ignite', block.center(), { pitch: 1, volume: 0.3, });
            };
            // if the player interacts, but the item isn't an igniting source or a candle, then the candle is turned off
            if (!selectedItem) {
                block.setPermutation(perm.withState("terra:toggled", false));
                dimension.playSound('extinguish.candle', block.center(), { pitch: 1, volume: 0.3, });
            };
        }
    });
});