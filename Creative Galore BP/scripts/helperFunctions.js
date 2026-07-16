// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

/**
 * @remarks
 * Decrements the stack of a player's held item.
 * @param { import('@minecraft/server').Player } player
 * The player entity whose item stack will decrease.
 * @param { number } quantity
 * The quantity that will be removed from within the stack.
 * If omitted, said quantity will be 1.
 * @throws This function can throw errors.
 */
export function decrementStack(player, quantity = 1) {
    let equipment = player.getComponent('equippable');
    let selectedItem = equipment.getEquipment(`Mainhand`);
    if (player.getGameMode() !== "Creative") {
        if (selectedItem.amount > 1) {
            selectedItem.amount -= 1;
            equipment.setEquipment(`Mainhand`, selectedItem);
        } else if (selectedItem.amount === 1) {
            equipment.setEquipment(`Mainhand`, undefined); // clear the slot if only 1 item left
        }
    }
};

/**
 * @remarks
 * Checks the block's ID to determine whether it's a non-full block (either non-solid blocks or partial solid blocks).
 * 
 * This is useful for situations where you need to check a neighbor block, like for connectable blocks.
 * @param { import('@minecraft/server').Block } block
 * The block that will be tested as a non-full block.
 * @throws This function can throw errors.
 */
export function nonFullBlocks(block) {
    const id = String(block?.typeId).toLowerCase()
    return (
        id.includes("air") ||
        id.includes("amethyst_cluster") ||
        id.includes("banner") ||
        id.includes("bed") ||
        id.includes("button") ||
        id.includes("cake") ||
        id.includes("candle") ||
        id.includes("carpet") ||
        id.includes("chain") ||
        id.includes("crop") ||
        id.includes("deadbush") ||
        id.includes("door") ||
        id.includes("fern") ||
        id.includes("flower") ||
        id.includes("head") ||
        id.includes("kelp") ||
        id.includes("ladder") ||
        id.includes("lantern") ||
        id.includes("lever") ||
        id.includes("pane") ||
        id.includes("pointed_dripstone") ||
        id.includes("pressure_plate") ||
        id.includes("rail") ||
        id.includes("rod") ||
        id.includes("sapling") ||
        id.includes("scaffolding") ||
        id.includes("seagrass") ||
        id.includes("short_grass") ||
        id.includes("sign") ||
        id.includes("skull") ||
        id.includes("slab") ||
        id.includes("tall_grass") ||
        id.includes("torch") ||
        id.includes("trapdoor") ||
        id.includes("vine")
    );
};

/**
 * @remarks
 * Replaces a player's held item.
 * @param { import('@minecraft/server').Player } player
 * The player entity whose item stack will be replaced.
 * @param { string } newItem
 * The new item that will replace the old one.
 * @param { number } quantity
 * The quantity of this new item stack.
 * If omitted, said quantity will be 1.
 * @throws This function can throw errors.
 */
export function replaceMainhandItem(player, newItem, quantity = 1) {
    let equipment = player.getComponent('equippable');
    let selectedItem = equipment.getEquipment(`Mainhand`);
    if (player.getGameMode() !== "Creative") {
        equipment.setEquipment(`Mainhand`, new ItemStack(newItem, quantity));
    }
};