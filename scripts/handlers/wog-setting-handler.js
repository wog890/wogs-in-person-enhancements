import { MODULE_ID } from "../main.js"
import { WogFlagHandler } from "./wog-flag-handler.js"


// EXPORTS --------------------------------------------------------------------------------

export const SETTINGS = {
    BLOCK_CHAT: 'block-chat',
    DEFAULT_FOCUSED_ACTORS: 'default-focused-actors',
    DEFAULT_SPLASH: 'default-splash',
    DISPLAY_USER: 'display-user',
    INTERCEPT_SHOW_PLAYERS: 'intercept-show-players',
    MUTE_DISPLAY_USER: 'mute-display-user',
    REMOVE_GM_MESSAGE_INPUT: 'remove-gm-message-input',
    TABLETOP_GRID_SIZE: 'tabletop-grid-size',
    TABLETOP_USER: 'tabletop-user',
    TABLETOP_WIDTH: 'tabletop-width',
}


export class WogSettingHandler {

    // PUBLIC -----------------------------------------------------------------------------

    /**
     * Gets the setting for the provided setting id and module id
     * 
     * @param {string} settingId    String id of the requested setting
     * @param {string} moduleId     String id of the requested module
     * @returns The current value of the requested module setting
     */
    static getSetting(settingId, moduleId=MODULE_ID) {
        return game.settings.get(moduleId, settingId)
    }

    /**
     * Returns true if the provided user is the set Display User. Tests the current user if no id is provided.
     * @param {string} [userId = game.user.id] Id of the user to be checked
     * @returns True if the user is the set Display User and false if not
     */
    static isDisplayUser(userId) {
        userId = userId ?? game.user.id
        return (userId === this.getSetting(SETTINGS.DISPLAY_USER))
    }

    /**
     * Returns true if the provided user is the set Tabletop User. Tests the current user if no id is provided. Always returns false if the provided user id is a GM.
     * @param {string} [userId = game.user.id] Id of the user to be checked
     * @returns True if the user is the set Tabletop User and false if not
     */
    static isTabletopUser(userId) {
        userId = userId ?? game.user.id
        if (game.users.get(userId)?.isGM) return false
        return (userId === this.getSetting(SETTINGS.TABLETOP_USER))
    }

    static registerGameSettings() {
        const userOptions = this.#getUserOptions()

        game.settings.register(MODULE_ID, SETTINGS.DISPLAY_USER, {
            name: 'Display User',
            hint: 'The user that will automatically open the Display Screen Popout when they join the session',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: String,
            choices: userOptions,
            default: ''
        })

        game.settings.register(MODULE_ID, SETTINGS.TABLETOP_USER, {
            name: 'Tabletop User',
            hint: 'The user that should be treated as the Tabletop Display',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: String,
            choices: userOptions,
            default: ''
        })

        game.settings.register(MODULE_ID, SETTINGS.TABLETOP_GRID_SIZE, {
            name: 'Tabletop Grid Width',
            hint: 'Width of grid you want displayed. Units of measurement must be the same for this setting and Tabletop Screen Width. For example, if you want a 1 inch grid on a tv with a 42.5 inch wide display. Then set this setting to 1 and the next to 42.5. If you want a 30mm grid on a tv with a 1080mm set this setting to 30 and the next to 1080.',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: Number
        })
        
        game.settings.register(MODULE_ID, SETTINGS.TABLETOP_WIDTH, {
            name: 'Tabletop Screen Width',
            hint: 'Width of the TV or tabletop display you are utilizing. See above for units of measurements. CRITICAL: this is the width of the display area, not the entire width of the TV.',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: Number
        })

        game.settings.register(MODULE_ID, SETTINGS.DEFAULT_SPLASH, {
            name: 'Default Scene Splash',
            hint: 'Splash image that will be shown on the display screen if the current scene does not have a set splash image.',
            scope: 'world',
            config: true,
            requiresReload: false,
            type: String,
            filePicker: 'image'
        })

        game.settings.register(MODULE_ID, SETTINGS.BLOCK_CHAT, {
            name: 'Block Chat',
            hint: 'Blocks all chat features for everyone but the GM. Chat features are always disabled for the Tabletop user',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: Boolean,
            default: true
        })

        game.settings.register(MODULE_ID, SETTINGS.REMOVE_GM_MESSAGE_INPUT, {
            name: 'Remove GM Chat Input',
            hint: 'Removes the chat input box in the bottom right of the screen',
            scope: 'world',
            config: true,
            requiresReload: true,
            type: Boolean,
            default: true
        })

        game.settings.register(MODULE_ID, SETTINGS.INTERCEPT_SHOW_PLAYERS, {
            name: 'Intercept Show Players',
            hint: 'Intercept attempts to show players images (e.g. by clicking the "Show Players" button in combat). This functionality is always blocked for the Tabletop User. GM always retains functionality.',
            scope: 'world',
            config: true,
            requiresReload: false,
            type: Boolean,
            default: true
        })

        game.settings.register(MODULE_ID, SETTINGS.MUTE_DISPLAY_USER, {
            name: 'Mute Display User',
            hint: `Sets display user's volume settings to 0 automatically when display screen is opened.`,
            scope: 'world',
            config: true,
            requiresReload: false,
            type: Boolean,
            default: false
        })

        game.settings.register(MODULE_ID, SETTINGS.DEFAULT_FOCUSED_ACTORS, {
            name: 'Default Focused Actors',
            scope: 'world',
            config: false,
            requiresReload: false,
            type: Array,
            default: []
        })
    }

    static shouldBlockChatFeatures() {
        if (game.user.isGM) return false
        if (this.isTabletopUser()) return true
        if (this.getSetting(SETTINGS.BLOCK_CHAT)) return true
        return false
    }

    static shouldBlockImagePopouts() {
        if (game.user.isGM) return false
        if (this.isTabletopUser() || this.isDisplayUser()) return true
        if (this.getSetting(SETTINGS.INTERCEPT_SHOW_PLAYERS)) return true
        return false
    }

    static shouldBlockPan() {
        if (WogFlagHandler.getSceneType() === 'battlemap') return true
        return false
    }

    static shouldBlockPanBeImplemented() {
        if (this.isTabletopUser()) return true
        return false
    }


    // PRIVATE ----------------------------------------------------------------------------

    // Returns a list of available users as an object with keys being user.id and value being user.name. Adds one blank option.
    static #getUserOptions() {
        const users = {'': ''}

        for (const user of game.users.contents) {
            users[user.id] = user.name
        }

        return users
    }

}