// This file was made by Kaiōga (@Kaioga5), and modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// :: NOTES ::
// * even though there's an existing waterloggable component, the whole interaction part cancels it out.
// ** for this same reason, there's additional steps to waterlogging with structures.

// Import necessary modules from Minecraft server API
import { world, system, ItemStack } from '@minecraft/server';
import { decrementStack, replaceMainhandItem } from './helperFunctions';

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to be placed upon itself like a slab.
 * ```json
 * {
 *      "terra:on_slab_interact": {
 *          "sound": "place.stone" // string
 *      }
 * }
 * ```
 * @param { string } sound
 * The sound that the block will make when stacked upon.
 * If omitted, the block will sound like stone.
 */
const onSlabInteract = {
    onPlayerInteract({ block, player, face, dimension }, { params }) {
        // Destructure event data for easier access
        const sound = params.sound ?? 'place.stone';
        const equipment = player.getComponent('equippable');
        const selectedItem = equipment.getEquipment(`Mainhand`);

        // cancel if the parameters aren't correct
        if (sound === undefined || typeof sound !== "string") {
            return console.error(`Parameter "sound" is not of type string`);
        };

        // Check if the selected item is a slab and the block is not already double
        if (player.getComponent('equippable').getEquipment(`Mainhand`)?.typeId === block.typeId && !block.permutation.getState('terra:double')) {
            // Check if the interaction is valid based on vertical half and face
            const verticalHalf = block.permutation.getState('minecraft:vertical_half');
            const isBottomUp = verticalHalf === 'bottom' && face === 'Up';
            const isTopDown = verticalHalf === 'top' && face === 'Down';
            if (isBottomUp || isTopDown) {
                // Reduces item count if not in creative mode
                decrementStack(player, 1)
                // Set block to double and remove water if present
                block.setPermutation(block.permutation.withState('terra:double', true));
                block.setWaterlogged(false);
                // Play sound effect
                player.playSound(sound);
            }
        }

        // Check if the selected item is a water bucket and the block is not waterlogged or double
        if (selectedItem?.typeId === 'minecraft:water_bucket' && !block.permutation.getState('terra:waterlogged') && !block.permutation.getState('terra:double')) {
            // Play sound effect
            player.playSound('bucket.empty_water');
            // If not in creative mode, replace water bucket with empty bucket
            replaceMainhandItem(player, 'minecraft:bucket', 1);
            // Set block to waterlogged and place corresponding structure
            block.setPermutation(block.permutation.withState('terra:waterlogged', true));
            const verticalHalf = block.permutation.getState('minecraft:vertical_half');
            // Split the block identifier and use only the part after the colon
            const slabType = block.typeId.split(':')[1];
            // These structures contain the waterlogged slabs, made with an NBT editor
            const structureName = (verticalHalf === 'bottom') ? `slabs:${slabType}_bottomSlab` : `slabs:${slabType}_topSlab`;
            const { x, y, z } = block;
            world.structureManager.place(structureName, dimension, { x, y, z });
        }
    }
};

// Subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // Register a custom component named terra:on_slab_interact for slab interaction 
    eventData.blockComponentRegistry.registerCustomComponent('terra:on_slab_interact', onSlabInteract);
});