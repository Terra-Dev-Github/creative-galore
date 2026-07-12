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