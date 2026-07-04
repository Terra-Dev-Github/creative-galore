// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// :: NOTES ::
// * all scripts are the same when it comes to onPlace and onPlayerDestroy
// ** it runs the event under those conditions instead of constantly ticking (which lowers performance dramatically)

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to connect to itself in the same vertical plane, based on cardinal direction.
 * @example
 * ```json
 * {
 *      "terra:self_vertical_cardinal_connections": {
 *          "block_filter": [ // string || array
 *              "terra:red_curtain",
 *              "terra:green_curtain",
 *              "terra:blue_curtain"
 *          ]
 *      }
 * }
 * ```
 * @param { string | string[] } block_filter
 * The listed blocks to accept connections from. Can be a string or an array.
 * If omitted, the block this component is applied to will only connect to itself.
 * @requires
 * `terra:top_bit` and `terra:bottom_bit` block states to define and accept connections.
 */
export const verticalConnecting = {
    onTick: ({ block }, { params }) => {
        // destructure event data for easier access
        const blockFilterParam = params.block_filter ?? block.typeId;
        // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
        let includeBlocks;
        const blockFilter = (blockFilterParam instanceof Array) ? includeBlocks = blockFilterParam.slice() : block.typeId;
        // get blocks around our block and their direction
        const aboveBlock = block.above();
        const belowBlock = block.below();
        const cardinalDirection = block?.permutation.getState('minecraft:cardinal_direction');
        const aboveCardinalDirection = aboveBlock?.permutation.getState('minecraft:cardinal_direction');
        const belowCardinalDirection = belowBlock?.permutation.getState('minecraft:cardinal_direction');

        // check if the adjacent block is in the array or string
        const aboveConnects = includeBlocks.includes(aboveBlock?.typeId);
        const belowConnects = includeBlocks.includes(belowBlock?.typeId);

        // update block states based on the surrounding blocks and their cardinal direction
        if (cardinalDirection === 'north') {
            if (aboveCardinalDirection === 'north') block.setPermutation(block.permutation.withState('terra:curtain_bottom', aboveConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_bottom', 0));

            if (belowCardinalDirection === 'north') block.setPermutation(block.permutation.withState('terra:curtain_top', belowConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_top', 0));
        };
        if (cardinalDirection === 'south') {
            if (aboveCardinalDirection === 'south') block.setPermutation(block.permutation.withState('terra:curtain_bottom', aboveConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_bottom', 0));

            if (belowCardinalDirection === 'south') block.setPermutation(block.permutation.withState('terra:curtain_top', belowConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_top', 0));
        };
        if (cardinalDirection === 'east') {
            if (aboveCardinalDirection === 'east') block.setPermutation(block.permutation.withState('terra:curtain_bottom', aboveConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_bottom', 0));

            if (belowCardinalDirection === 'east') block.setPermutation(block.permutation.withState('terra:curtain_top', belowConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_top', 0));
        };
        if (cardinalDirection === 'west') {
            if (aboveCardinalDirection === 'west') block.setPermutation(block.permutation.withState('terra:curtain_bottom', aboveConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_bottom', 0));

            if (belowCardinalDirection === 'west') block.setPermutation(block.permutation.withState('terra:curtain_top', belowConnects ? 1 : 0));
            else block.setPermutation(block.permutation.withState('terra:curtain_top', 0));
        };
    }
};

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // register a custom component named 'terra:curtain_properties' for the block behavior (vertical connecting based on cardinal direction)
    eventData.blockComponentRegistry.registerCustomComponent('terra:curtain_properties', verticalConnecting);
});