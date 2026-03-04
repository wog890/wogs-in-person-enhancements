import { MODULE_ID } from "./main.js"


export let DEBUG = true

/**
 * Emits an error to the console. Automatically adds the module id to the message.
 * 
 * @param  {...any} msgs 
 */
export function errorToConsole(...msgs) {
    if (msgs.length === 0) return
    if (msgs.length === 1) {
        console.error(`${MODULE_ID} | ${msgs[0]}`)
    }
    else {
        console.error(MODULE_ID, ...msgs)
    }
}

/**
 * Emits an log to the console. Automatically adds the module id to the message.
 * 
 * @param  {...any} msgs 
 */
export function logToConsole(...msgs) {
    if (!DEBUG || msgs.length === 0) return
    if (msgs.length === 1) {
        console.log(`${MODULE_ID} | ${msgs[0]}`)
    }
    else {
        console.log(MODULE_ID, ...msgs)
    }
}