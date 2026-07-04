// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to be rideable (or act as a seat).
 * ```json
 * {
 *      "terra:block_seat": {
 *          "seat_height": 0.5 // number
 *      }
 * }
 * ```
 * @param { number } seat_height
 * The height of the seat from the ground up, accounting as a full block unit.
 * If omitted, the default height will be of 0.5 (or the height of a slab).
 */
const blockSeat = {
    onPlayerInteract: ({ block, player, dimension }, { params }) => {
        const aboveBlock = block.above();
        const seatHeight = params.seat_height ?? 0.5
        // cancel if the parameters aren't correct
        if (seatHeight === undefined || typeof seatHeight !== "number") {
            return console.error(`Parameter "seat_height" is not of type number`);
        };
        const { x, y, z } = block.location;
        // the rideable entity appears in the exact center of the block, so we'll account for that after the fact
        const seatHeightModifier = (y - 0.25) + seatHeight;
        const spawnLoc = { x: x + 0.5, y: seatHeightModifier, z: z + 0.5 }

        if (aboveBlock?.typeId === 'minecraft:air') {
            dimension.spawnEntity('terra:player_sit', spawnLoc).getComponent('minecraft:rideable').addRider(player)
        } else return;
    },
    onPlayerBreak: ({ block }, { params }) => {
        const seatHeight = params.seat_height ?? 0.5
        // cancel if the parameters aren't correct
        if (seatHeight === undefined || typeof seatHeight !== "number") {
            return console.error(`Parameter "seat_height" is not of type number`);
        };
        const { x, y, z } = block.location;
        // the rideable entity appears in the exact center of the block, so we'll account for that after the fact
        const seatHeightModifier = (y - 0.5) + seatHeight;
        const spawnLoc = { x: x, y: seatHeightModifier, z: z }
        const seats = block.dimension.getEntities({type: "terra:player_sit", location: spawnLoc});

        for (const seat of seats) {
            if (seat.getComponent('minecraft:rideable')?.getRiders().some(r => r.typeId === "minecraft:player")) {
                seat.getComponent('minecraft:rideable')?.ejectRiders();
            };
        }
    }
};

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // register the custom component
    eventData.blockComponentRegistry.registerCustomComponent('terra:block_seat', blockSeat);
});