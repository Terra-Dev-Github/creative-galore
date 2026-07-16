// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API and helper functions
import { system, world, MolangVariableMap, BlockPermutation } from '@minecraft/server';
import { decrementStack, nonFullBlocks } from './helperFunctions';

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
export const blockSeat = {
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

        if ((aboveBlock?.typeId === 'minecraft:air') && !player.isSneaking) {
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
        const seats = block.dimension.getEntities({ type: "terra:player_sit", location: spawnLoc });

        for (const seat of seats) {
            if (seat.getComponent('minecraft:rideable')?.getRiders().some(r => r.typeId === "minecraft:player")) {
                seat.getComponent('minecraft:rideable')?.ejectRiders();
            };
        }
    }
};

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to flip sideways before being placed based on a neighbor connection (i.e. door hinge placement).
 * @example
 * ```json
 * {
 *      "terra:door_hinge_placement": {
 *          "double_block_filter": [ // string || array
 *              "terra:oak_shutter",
 *              "terra:birch_shutter",
 *              "terra:spruce_shutter"
 *          ]
 *      }
 * }
 * ```
 * @param { string | string[] } double_block_filter
 * The listed blocks to accept connections from. This helps in the formation of double doors.
 * If omitted, the block this component is applied to will only check for itself.
 * @requires
 * `terra:hinge_bit` and `terra:open` boolean block states to define and accept connections.
 * 
 * All of `minecraft:cardinal_direction` block states to define and accept connections.
 */
export const doorHingePlacement = {
    onPlace: ({ block }, { params }) => {
        // destructure event data for easier access
        let blockFilter = [];
        const blockFilterParam = params.double_block_filter ?? block.typeId;
        // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
        if (Array.isArray(blockFilterParam)) {
            blockFilter = blockFilterParam;
        } else if (typeof blockFilterParam === "string") {
            blockFilter = [blockFilterParam];
        } else {
            // cancel if the parameters aren't correct
            return console.error(`Parameter "double_block_filter" is not of type string or array`);
        };
        // get adjacent blocks, their direction and states
        const [north, south, east, west] = [block.north(), block.south(), block.east(), block.west()];
        let leftBlock;
        let rightBlock;
        const currentStates = block.permutation.getAllStates();
        const cardinalDir = block.permutation.getState('minecraft:cardinal_direction');
        const hingeBit = block.permutation.getState('terra:hinge_bit');
        const openState = block.permutation.getState('terra:open');
        // i wish there was a better way to handle this without the mess of functions
        if (cardinalDir === "north") {
            leftBlock = west;
            rightBlock = east;
        } else if (cardinalDir === "south") {
            leftBlock = east;
            rightBlock = west;
        } else if (cardinalDir === "east") {
            leftBlock = south;
            rightBlock = north;
        } else if (cardinalDir === "west") {
            leftBlock = north;
            rightBlock = south;
        };

        const leftCD = leftBlock?.permutation.getState('minecraft:cardinal_direction');
        const leftHB = leftBlock?.permutation.getState('terra:hinge_bit');
        const leftOpen = leftBlock?.permutation.getState('terra:open');

        // check if the left-adjacent block is in the array and if the right-adjacent block isn't a full block
        const leftConnects = blockFilter.includes(leftBlock?.typeId);
        const rightDeflects = nonFullBlocks(rightBlock);

        // update block states based on the surrounding blocks and their states
        if (!rightDeflects) {
            block.setPermutation(BlockPermutation.resolve(block?.typeId, { ...currentStates, 'terra:hinge_bit': 1 }));
        };

        if (leftCD === cardinalDir && leftOpen === openState && leftHB === hingeBit) {
            block.setPermutation(BlockPermutation.resolve(block?.typeId, { ...currentStates, 'terra:hinge_bit': 1 }));
        };
    }
};

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to connect to itself in the same horizontal plane, based on cardinal direction.
 * @example
 * ```json
 * {
 *      "terra:horizontal_cardinal_connections": {
 *          "block_filter": [ // string || array
 *              "terra:oak_bench",
 *              "terra:birch_bench",
 *              "terra:spruce_bench"
 *          ]
 *      }
 * }
 * ```
 * @param { string | string[] } block_filter
 * The listed blocks to accept connections from.
 * If omitted, the block this component is applied to will only connect to itself.
 * @requires
 * `terra:left_bit` and `terra:right_bit` block states to define and accept connections.
 * 
 * All of `minecraft:cardinal_direction` block states to define and accept connections.
 */
export const horizontalCardinalConnecting = {
    onTick: ({ block }, { params }) => {
        // destructure event data for easier access
        let blockFilter = [];
        const blockFilterParam = params.block_filter ?? block.typeId;
        // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
        if (Array.isArray(blockFilterParam)) {
            blockFilter = blockFilterParam;
        } else if (typeof blockFilterParam === "string") {
            blockFilter = [blockFilterParam];
        } else {
            // cancel if the parameters aren't correct
            return console.error(`Parameter "double_block_filter" is not of type string or array`);
        };
        // get adjacent blocks, their direction and states
        const [north, south, east, west] = [block.north(), block.south(), block.east(), block.west()];
        let leftBlock;
        let rightBlock;
        const cardinalDir = block?.permutation.getState('minecraft:cardinal_direction');
        // i wish there was a better way to handle this without the mess of functions
        if (cardinalDir === "north") {
            leftBlock = west;
            rightBlock = east;
        } else if (cardinalDir === "south") {
            leftBlock = east;
            rightBlock = west;
        } else if (cardinalDir === "east") {
            leftBlock = south;
            rightBlock = north;
        } else if (cardinalDir === "west") {
            leftBlock = north;
            rightBlock = south;
        };
        const leftCD = leftBlock?.permutation.getState('minecraft:cardinal_direction');
        const rightCD = rightBlock?.permutation.getState('minecraft:cardinal_direction');

        // check if the adjacent block is in the array or string
        const leftConnects = blockFilter.includes(leftBlock?.typeId);
        const rightConnects = blockFilter.includes(rightBlock?.typeId);

        // update block states based on the surrounding blocks and their cardinal direction
        if (leftCD === cardinalDir) block.setPermutation(block.permutation.withState('terra:right_bit', leftConnects ? 1 : 0));
        else block.setPermutation(block.permutation.withState('terra:right_bit', 0));

        if (rightCD === cardinalDir) block.setPermutation(block.permutation.withState('terra:left_bit', rightConnects ? 1 : 0));
        else block.setPermutation(block.permutation.withState('terra:left_bit', 0));
    }
};

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to connect to itself in the same horizontal plane.
 * @example
 * ```json
 * {
 *      "terra:horizontal_plane_connections": {
 *          "block_filter": [ // string || array
 *              "terra:oak_table",
 *              "terra:birch_table",
 *              "terra:spruce_table"
 *          ]
 *      }
 * }
 * ```
 * @param { string | string[] } block_filter
 * The listed blocks to accept connections from.
 * If omitted, the block this component is applied to will only connect to itself.
 * @requires
 * All of `terra:${cardinal_direction}_connect` block states to define and accept connections.
 */
export const horizontalPlaneConnecting = {
    onTick: ({ block }, { params }) => {
        // destructure event data for easier access
        let blockFilter = [];
        const blockFilterParam = params.block_filter ?? block.typeId;
        // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
        if (Array.isArray(blockFilterParam)) {
            blockFilter = blockFilterParam;
        } else if (typeof blockFilterParam === "string") {
            blockFilter = [blockFilterParam];
        } else {
            // cancel if the parameters aren't correct
            return console.error(`Parameter "double_block_filter" is not of type string or array`);
        };
        // get adjacent blocks and states
        const directions = [
            { block: block.north(), state: "terra:north_connect" },
            { block: block.south(), state: "terra:south_connect" },
            { block: block.east(), state: "terra:east_connect" },
            { block: block.west(), state: "terra:west_connect" }
        ];

        // update block states based on the presence of adjacent blocks that match the one placed
        for (const dir of directions) {
            const adjacent = dir.block;
            const adjacentConnects = blockFilter.includes(adjacent?.typeId);
            block.setPermutation(block.permutation.withState(dir.state, adjacentConnects ? 1 : 0));
        }
    }
};

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to emmit particles on the defined origin points.
 * 
 * **Note:** This component is not affected by the `minecraft:transformation` component
 * 
 * Depending on the parameter, this component might need the `terra:toggled` block state as a boolean to work.
 * ```json
 * {
 *      "terra:particle_emmitter": [
 *          { // object
 *              "particle": "minecraft:basic_smoke_particle", // string
 *              "x": 0, // number
 *              "y": 16, // number
 *              "z": 0, // number
 *              "requires_toggled_state": true // boolean
 *          },
 *          {
 *              // you can have multiple objects
 *          }
 *      ]
 * }
 * ```
 * @param { string } particle
 * The defined particle.
 * @param { number } x
 * The position in the `x` axis. The center of the block is 0.
 * @param { number } y
 * The position in the `y` axis. The center of the block is 8.
 * @param { number } z
 * The position in the `z` axis. The center of the block is 0.
 * @param { boolean } requires_toggled_state
 * Whether the particles are emmitted if the `terra:toggled` state is true.
 * @throws This function can throw errors.
 */
export const particleEmmitter = {
    onRandomTick: ({ block, dimension }, { params }) => {
        // iterates over each object in the component's array
        for (const { particle, x, y, z, requires_toggled_state } of params) {
            // cancel if the parameters aren't correct
            if (particle === undefined || typeof particle !== "string") {
                return console.error(`Parameter "particle" is not of type string`);
            };
            if (x === undefined || typeof x !== "number") {
                return console.error(`Parameter "x" is not of type number`);
            };
            if (y === undefined || typeof y !== "number") {
                return console.error(`Parameter "y" is not of type number`);
            };
            if (z === undefined || typeof z !== "number") {
                return console.error(`Parameter "z" is not of type number`);
            };
            if (typeof requires_toggled_state !== "boolean") {
                return console.error(`Parameter "requires_toggled_state" is not of type boolean`);
            };
            // create an empty MolangVariableMap
            const molangVariables = new MolangVariableMap();
            // define offset and final location
            const xParticle = block.location.x + 0.5 + (x / 16);
            const yParticle = block.location.y + (y / 16);
            const zParticle = block.location.z + 0.5 + (z / 16);
            const currentState = block.permutation.getState('terra:toggled') ?? false;
            // spawn the particle (if there isn't a condition or if there is and it is met)
            if ((!requires_toggled_state || requires_toggled_state === undefined) || (requires_toggled_state === currentState)) {
                dimension.spawnParticle(particle, { x: xParticle, y: yParticle, z: zParticle }, molangVariables);
            };
        }
    }
}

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
    onPlayerInteract: ({ block, player, dimension }, { params }) => {
        // destructure event data for easier access
        const maxStackableCountParam = params.max_count ?? 1;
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
        if ((selectedItem?.typeId === block.typeId) && !player.isSneaking) {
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

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to be toggled between two states when interacted with.
 * ```json
 * {
 *      "terra:toggleable": [
 *          {
 *              "start_sound": "open.wooden_trapdoor", // string
 *              "end_sound": "close.wooden_trapdoor", // string
 *              "state": "terra:toggled" // string
 *          },
 *          {
 *              // you can have multiple objects
 *          }
 *      ]
 * }
 * ```
 * @param { string } start_sound
 * The sound that the block will make when toggled to its enabled state.
 * @param { string } end_sound
 * The sound that the block will make when toggled back.
 * @param { string } state
 * The defined boolean state to check for.
 * @throws This function can throw errors.
 */
export const toggleableBlock = {
    onPlayerInteract: ({ player, block, dimension }, { params }) => {
        for (const { start_sound, end_sound, state, required_items } of params) {
            // cancel if the parameters aren't correct
            if (start_sound === undefined || typeof start_sound !== "string") {
                return console.error(`Parameter "start_sound" is not of type string`);
            };
            if (end_sound === undefined || typeof end_sound !== "string") {
                return console.error(`Parameter "end_sound" is not of type string`);
            };
            if (state === undefined || typeof state !== "string") {
                return console.error(`Parameter "state" is not of type string`);
            };
            let requiredToggleKeyFilter = [];
            const requiredItemsParam = params.required_items ?? "none";
            // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
            if (Array.isArray(requiredItemsParam)) {
                requiredToggleKeyFilter = requiredItemsParam;
            } else if (typeof requiredItemsParam === "string") {
                requiredToggleKeyFilter = [requiredItemsParam];
            } else if (requiredToggleKeyFilter === undefined) {
                requiredToggleKeyFilter = "none";
            } else {
                // cancel if the parameters aren't correct
                return console.error(`Parameter "required_items" is not of type string or array`);
            };

            // destructure event data for easier access
            const isToggled = block.permutation.getState(state);
            const soundPitch = isToggled ? 0.5 : 0.6;
            const sound = isToggled ? end_sound : start_sound

            // toggle the block state
            if (!player.isSneaking) {
                block.setPermutation(block.permutation.withState(state, !isToggled));
                dimension.playSound(sound, block.center(), {
                    pitch: soundPitch,
                    volume: 0.9,
                });
            }
        }
    }
};

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to connect to itself in the same vertical plane, based on cardinal direction.
 * @example
 * ```json
 * {
 *      "terra:vertical_cardinal_connections": {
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
 * 
 *  All of `minecraft:cardinal_direction` block states to define and accept connections.
 */
export const verticalCardinalConnecting = {
    onTick: ({ block }, { params }) => {
        // destructure event data for easier access
        let blockFilter = [];
        const blockFilterParam = params.block_filter ?? block.typeId;
        // if an array is defined instead of a string, we let it exist, else it defaults to the block's identifier
        if (Array.isArray(blockFilterParam)) {
            blockFilter = blockFilterParam;
        } else if (typeof blockFilterParam === "string") {
            blockFilter = [blockFilterParam];
        } else {
            // cancel if the parameters aren't correct
            return console.error(`Parameter "double_block_filter" is not of type string or array`);
        };
        // get blocks around our block and their direction
        const aboveBlock = block.above();
        const belowBlock = block.below();
        const cardinalDirection = block?.permutation.getState('minecraft:cardinal_direction');
        const aboveCardinalDirection = aboveBlock?.permutation.getState('minecraft:cardinal_direction');
        const belowCardinalDirection = belowBlock?.permutation.getState('minecraft:cardinal_direction');

        // check if the adjacent block is in the array or string
        const aboveConnects = blockFilter.includes(aboveBlock?.typeId);
        const belowConnects = blockFilter.includes(belowBlock?.typeId);

        // update block states based on the surrounding blocks and their cardinal direction
        if (aboveCardinalDirection === cardinalDirection) block.setPermutation(block.permutation.withState('terra:bottom_bit', aboveConnects ? 1 : 0));
        else block.setPermutation(block.permutation.withState('terra:bottom_bit', 0));

        if (belowCardinalDirection === cardinalDirection) block.setPermutation(block.permutation.withState('terra:top_bit', belowConnects ? 1 : 0));
        else block.setPermutation(block.permutation.withState('terra:top_bit', 0));
    }
};