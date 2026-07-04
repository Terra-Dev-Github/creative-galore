// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API and helper functions
import { system, world } from '@minecraft/server';
import { decrementStack } from './helperFunctions';

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to be placed upon itself (e.g. candles, sea pickles, turtle eggs).
 * 
 * **Note:** This component must be added inside each stackable phase permutation but the last one to work correctly.
 * @example
 * ```json
 * {
 *      "terra:stackable": {
 *          "max_count": 1, // number
 *          "sound": "place.stone" // string
 *      }
 * }
 * ```
 * @param { number } max_count
 * The limit of which the block can be stacked upon.
 * If omitted, the value will default to 1.
 * @param { string } sound
 * The sound that the block will make when stacked upon.
 * If omitted, the block will sound like stone.
 * @requires
 * `terra:stackable` block state defining all the stackable phases (starting enumerating from 0).
 */
export const stackableBlock = {
    onPlayerInteract: (e, { params }) => {
        // destructure event data for easier access
        const { block, player, dimension } = e;
        const maxStackableCountParam = params.max_count ?? 1;
        // adjusting to the actual code
        const maxStackableCount = maxStackableCountParam - 1;
        const sound = params.sound ?? "place.stone";
        const selectedItem = player.getComponent('equippable').getEquipment(`Mainhand`);
        const currentStackableCount = block.permutation.getState("terra:stackable");
        const newStackableCount = currentStackableCount + 1;

        // cancel the event if the block state is non-existent or if the parameters aren't correct
        if (currentStackableCount === undefined || typeof currentStackableCount !== "number") {
            return;
        };
        if (maxStackableCount === undefined || typeof maxStackableCount !== "number") {
            return;
        };
        if (sound === undefined || typeof sound !== "string") {
            return console.error(`Parameter "sound" is not of type string`);
        };


        // if the player interacts with the matching block, the stackable count goes up
        if (selectedItem?.typeId === block.typeId) {
            // only works if the current count hasn't been capped
            if (currentStackableCount <= maxStackableCount) {
                // update block permutation to increment the block stacking
                block.setPermutation(block.permutation.withState("terra:stackable", newStackableCount));
                // play the sound string defined in the component parameter
                dimension.playSound(sound, block.center(), { pitch: 1, volume: 0.3, });
                // reduces item count if not in creative mode
                decrementStack(player, 1)
            }
        };
    }
};