import { system } from "@minecraft/server";

/** @param {number} yRotation */
function getIntercardinalDirection(yRotation) {
    // Converts the Y rotation into a positive angle below 360
    yRotation %= 360;
    if (yRotation < 0) yRotation += 360;

    // Returns the Y rotation as an intercardinal direction below 16
    return Math.round(yRotation / 22.5) % 16;
}

/** @type { import('@minecraft/server').BlockCustomComponent }
 * @remarks
 * Allows a block to face any of 16 intercardinal directions (e.g. mob heads, signs).
 * ```json
 * {
 *      "terra:intercardinal_orientation": {
 *          "y_rotation_offset": 180 // number
 *      }
 * }
 * ```
 * @param { number } y_rotation_offset
 * The offset in the`Y`rotation of the block.
 * If omitted, the default offset will be 0.
 */
const BlockIntercardinalOrientationComponent = {
    beforeOnPlayerPlace(event, { params }) {
        const { player, block } = event;
        const equipment = player.getComponent('equippable');
        const selectedItem = equipment.getEquipment(`Mainhand`);
        const blockItemId = block.typeId.split(':')[1];
        if (!player) return;

        // Get the "y_rotation_offset" value defined in the block JSON (default to 0) and add it to the player's Y rotation
        const yRotationOffset = params.y_rotation_offset ?? 0;
        const yRotation = player.getRotation().y + yRotationOffset;

        // Get the intercardinal direction value (0-15) from the player's Y rotation
        const direction = getIntercardinalDirection(yRotation);

        // Update the block permutation being placed
        event.permutationToPlace = event.permutationToPlace.withState("terra:intercardinal_direction", direction);
    },
};

// Register the custom component with the name "terra:intercardinal_orientation".
system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
    blockComponentRegistry.registerCustomComponent("terra:intercardinal_orientation", BlockIntercardinalOrientationComponent
    );
});