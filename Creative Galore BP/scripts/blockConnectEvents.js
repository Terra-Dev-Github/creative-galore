// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// define an array of block types to exclude from connections
const excludeBlocksArray = [
    'minecraft:air',
    'minecraft:snow_layer',
    'minecraft:wooden_door',
    'minecraft:iron_door',
    'minecraft:acacia_door',
    'minecraft:birch_door',
    'minecraft:crimson_door',
    'minecraft:dark_oak_door',
    'minecraft:jungle_door',
    'minecraft:oak_door',
    'minecraft:spruce_door',
    'minecraft:warped_door',
    'minecraft:mangrove_door',
    'minecraft:cherry_door',
    'minecraft:bamboo_door',
    'minecraft:iron_trapdoor',
    'minecraft:acacia_trapdoor',
    'minecraft:birch_trapdoor',
    'minecraft:crimson_trapdoor',
    'minecraft:dark_oak_trapdoor',
    'minecraft:jungle_trapdoor',
    'minecraft:oak_trapdoor',
    'minecraft:spruce_trapdoor',
    'minecraft:warped_trapdoor',
    'minecraft:mangrove_trapdoor',
    'minecraft:cherry_trapdoor',
    'minecraft:bamboo_trapdoor',
    'minecraft:trapdoor',
    // custom excluded blocks from other add-ons
    'terra:poplar_trapdoor',
    'terra:lab_trapdoor'
    // add other block types you want to exclude
];

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // register a custom component named 'terra:wall_connect' for wall blocks that only connect in a horizontal plane
    eventData.blockComponentRegistry.registerCustomComponent('terra:wall_connect', {
        onTick: (e) => {
            // destructure event data for easier access
            const { block } = e;
            block.permutation.withState('terra:upper_pieces', 0)

            // get adjacent blocks
            const aboveBlock = block.above();
            const north = block.north();
            const east = block.east();
            const south = block.south();
            const west = block.west();

            // check if the adjacent block is not in the excludeBlocksArray
            const northConnects = !excludeBlocksArray.includes(north?.typeId);
            const eastConnects = !excludeBlocksArray.includes(east?.typeId);
            const southConnects = !excludeBlocksArray.includes(south?.typeId);
            const westConnects = !excludeBlocksArray.includes(west?.typeId);
            const aboveConnects = !excludeBlocksArray.includes(aboveBlock?.typeId);

            // define an array of blocks that aren't completely solid, but can change their states and therefore the type of connection above
            const conditionedBlocksArray = [
                'minecraft:fence',
                'minecraft:wall',
                // custom conditioned blocks from other add-ons
                'terra:andesite_brick_wall',
                'terra:bone_brick_wall',
                'terra:diorite_brick_wall',
                'terra:dripstone_brick_wall',
                'terra:granite_brick_wall',
                'terra:mixed_stonebrick_wall',
                'terra:polished_andesite_brick_wall',
                'terra:polished_bone_brick_wall',
                'terra:polished_diorite_brick_wall',
                'terra:polished_dripstone_brick_wall',
                'terra:polished_granite_brick_wall',
                'terra:polished_limestone_brick_wall',
                'terra:polished_schist_brick_wall',
                'terra:schist_brick_wall'
            ];

            // check if the above block has certain conditions based on these arrays
            const fullAboveBlock = conditionedBlocksArray.includes(aboveBlock?.typeId);

            // update block states based on the presence of adjacent blocks
            block.setPermutation(block.permutation.withState('terra:north', northConnects ? 1 : 0));
            block.setPermutation(block.permutation.withState('terra:south', southConnects ? 1 : 0));
            block.setPermutation(block.permutation.withState('terra:east', eastConnects ? 1 : 0));
            block.setPermutation(block.permutation.withState('terra:west', westConnects ? 1 : 0));

            // toggle upper pieces
            if (aboveBlock.typeId !== 'minecraft:air' && (!fullAboveBlock || (fullAboveBlock && aboveConnects))) {
                block.setPermutation(block.permutation.withState('terra:upper_pieces', aboveConnects ? 1 : 0));
            } else block.setPermutation(block.permutation.withState('terra:upper_pieces', 0));
        }
    })
});