// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system } from '@minecraft/server';

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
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