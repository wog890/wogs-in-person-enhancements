import { MODULE_ID } from "../main.js"
import { logToConsole } from "../utils.js"
import { WogDisplayScreen } from "../ui/wog-display-screen.js"
import { WogSettingHandler } from "./wog-setting-handler.js"


// EXPORTS --------------------------------------------------------------------------------

export const SOCKET_TYPES = {
    ADD_FOCUSED_ACTOR: 'add-focused-actor',
    CLEAR_SHOWN_IMAGE: 'clear-shown-image',
    REMOVE_FOCUSED_ACTOR: 'remove-focused-actor',
    REPLACE_FOCUSED_ACTOR: 'replace-focused-actor',
    SHOW_IMAGE: 'show-image',
}

export class WogSocketHandler {

    // CONSTRUCTOR ------------------------------------------------------------------------

    constructor(id) {
        this.#socketId = `module.${id}`
    }


    // STATIC -----------------------------------------------------------------------------

    /**
     * @returns {WogSocketHandler} Socket handler registered to module
     */
    static getSocketHandler() {
        return game.modules.get(MODULE_ID).socketHandler
    }
    
    static initiateSocketHandler(id) {
        const module = game.modules.get(MODULE_ID)
        module.socketHandler = new WogSocketHandler(id)
        module.socketHandler.registerSocketHandlers()
    }


    // PUBLIC -----------------------------------------------------------------------------

    /**
     * Registers the main socket handler for the module.
     */
    registerSocketHandlers() {
        game.socket.on(this.#socketId, ({type, payload}) => {
            logToConsole(`Caught socket of type [[${type}]] and payload [[${payload}]]`)
            switch(type) {
                case SOCKET_TYPES.ADD_FOCUSED_ACTOR: this.#addFocusedPlayerActor(payload); break
                case SOCKET_TYPES.CLEAR_SHOWN_IMAGE: this.#clearImageShownOnDisplayScreen(); break;
                case SOCKET_TYPES.REMOVE_FOCUSED_ACTOR: this.#removeFocusedPlayerActor(payload); break;
                case SOCKET_TYPES.REPLACE_FOCUSED_ACTOR: this.#replaceFocusedPlayerActor(payload); break;
                case SOCKET_TYPES.SHOW_IMAGE: this.#showImageOnDisplayScreen(payload); break;
                default: throw new Error(`${MODULE_ID} | Unknown socket type [[${type}]]`)
            }
        })
    }

    /**
     * Emits a socket call of the type provided passing the provided payload.
     * 
     * @param {string}  type        Socket type to be sent. Use export const SOCKET_TYPES for list of socket types.
     * @param {*}       payload     Data to be sent.
     */
    emit(type, payload) {
        logToConsole(`Attempting to emit socket of type [[${type}]] and payload [[${payload}]]`)
        return game.socket.emit(this.#socketId, {type, payload})
    }


    // PRIVATE ----------------------------------------------------------------------------

    #socketId

    #addFocusedPlayerActor(actorId) {
        if (!WogSettingHandler.isDisplayUser()) return false
        WogDisplayScreen.instance.addPlayerActorToTracker(actorId)
    }

    #clearImageShownOnDisplayScreen() {
        if (!WogSettingHandler.isDisplayUser()) return false
        WogDisplayScreen.instance.render()
    }

    #removeFocusedPlayerActor(actorId) {
        if (!WogSettingHandler.isDisplayUser()) return false
        WogDisplayScreen.instance.removePlayerActorFromTracker(actorId)
    }

    /**
     * 
     * @param {Object} payload 
     * @param {String} payload.from Actor id that should be removed
     * @param {String} payload.to Actor id that shoud be added
     */
    #replaceFocusedPlayerActor(payload) {
        if (!WogSettingHandler.isDisplayUser()) return false
        WogDisplayScreen.instance.replacePlayerActorInTracker(payload.from, payload.to)
    }

    #showImageOnDisplayScreen(imgSrc) {
        if (!WogSettingHandler.isDisplayUser()) return false
        WogDisplayScreen.instance.showImage(imgSrc)
    }

}