// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system, world } from '@minecraft/server'

// import custom components from their dedicated files
import {
    blockSeat,
    doorHingePlacement,
    horizontalCardinalConnecting,
    horizontalPlaneConnecting,
    particleEmmitter,
    stackableBlock,
    toggleableBlock,
    verticalCardinalConnecting
} from './blockEvents';

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(e => {
    // register all the custom components
    e.blockComponentRegistry.registerCustomComponent('terra:block_seat', blockSeat);
    e.blockComponentRegistry.registerCustomComponent('terra:door_hinge_placement', doorHingePlacement);
    e.blockComponentRegistry.registerCustomComponent('terra:horizontal_cardinal_connections', horizontalCardinalConnecting);
    e.blockComponentRegistry.registerCustomComponent('terra:horizontal_plane_connections', horizontalPlaneConnecting);
    e.blockComponentRegistry.registerCustomComponent('terra:particle_emmitter', particleEmmitter)
    e.blockComponentRegistry.registerCustomComponent("terra:stackable", stackableBlock);
    e.blockComponentRegistry.registerCustomComponent("terra:toggleable", toggleableBlock);
    e.blockComponentRegistry.registerCustomComponent("terra:vertical_cardinal_connections", verticalCardinalConnecting);
});