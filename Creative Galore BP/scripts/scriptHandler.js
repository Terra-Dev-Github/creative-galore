// This file was made, modified and compiled by Heavenly (@heavenly7493) for TERRA.
// Do not distribute without permission.

// import necessary modules from Minecraft server API
import { system, world } from '@minecraft/server'

// import custom components from their dedicated files
import { stackableBlock } from './blockEvents';

// subscribe to the 'startup' event to register custom components
system.beforeEvents.startup.subscribe(eventData => {
    // register all the custom components
    eventData.blockComponentRegistry.registerCustomComponent("terra:stackable", stackableBlock);
});