import { WogFlagHandler } from "./handlers/wog-flag-handler.js"
import { SETTINGS, WogSettingHandler } from "./handlers/wog-setting-handler.js"
import { SOCKET_TYPES, WogSocketHandler } from "./handlers/wog-socket-handler.js"
import { hideAndBlockUI, registerAfterInitUIModifiers, registerAfterReadyUIModifiers } from "./handlers/wog-ui-handler.js"
import { WogDisplayScreen } from "./ui/wog-display-screen.js"
import { WogGMDisplayTabs } from "./ui/wog-gm-display-tabs.js"


export const MODULE_ID = 'wogs-in-person-enhancements'


// HOOKS ------------------------------------------------------------------------------

Hooks.once('init', onInit)

Hooks.once('libWrapper.Ready', onLibWrapperReady)

Hooks.once('PopOut:loaded', (app, node) => {
    if (app.id !== 'wog-display-screen') return
    WogDisplayScreen.instance.node = node
})

Hooks.once('ready', onReady)


// FUNCTIONS --------------------------------------------------------------------------

function addActorListImgClickDisplayImg() {
    document.querySelector('#sidebar-content')?.addEventListener('click', (event) => {
        if (!event.target.classList.contains('thumbnail')) return
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.SHOW_IMAGE, event.target.src)
    })
}

function blockZoom() {
    if (!WogSettingHandler.shouldBlockPanBeImplemented()) return

    libWrapper.register(MODULE_ID, 'foundry.canvas.Canvas.prototype.pan', async function(wrapper, ...args) {
        if (!args[0].override && WogSettingHandler.shouldBlockPan()) {
            args[0].scale = undefined
        }
        await wrapper(...args)
    }, 'WRAPPER')
}

function onActorUpdate(actor) {
    if (!game.user.isGM) return
    if (!WogGMDisplayTabs.instance.isActorActive(actor.id)) return
    if (!WogFlagHandler.getActorHasSyncedActors(actor)) return

    WogFlagHandler.getSyncedActors(actor).map((actorId) => game.actors.get(actorId)).forEach((syncedActor) => {
        syncedActor.update({
            'system.resources.heroPoints.value': actor.system.resources.heroPoints.value
        })
    })
}

function onCanvasReady() {
    if (!WogSettingHandler.isTabletopUser()) return
    if (WogFlagHandler.getSceneType() !== 'battlemap') return

    const gridSize = WogSettingHandler.getSetting(SETTINGS.TABLETOP_GRID_SIZE)
    const tabletopWidth = WogSettingHandler.getSetting(SETTINGS.TABLETOP_WIDTH)

    canvas.pan({
        scale: (gridSize*screen.width/tabletopWidth)/canvas.scene.grid.size,
        override: true
    })
}

function onInit() {
    WogSocketHandler.initiateSocketHandler(MODULE_ID)
    registerAfterInitUIModifiers()
}

function onReady() {
    CONFIG.debug.hooks = true

    WogSettingHandler.registerGameSettings()
    registerAfterReadyUIModifiers()
    hideAndBlockUI()

    addActorListImgClickDisplayImg()
    blockZoom()

    Hooks.on('canvasReady', onCanvasReady)
    Hooks.on('updateToken', onTokenUpdate)
    Hooks.on('updateActor', onActorUpdate)

    if (WogSettingHandler.isTabletopUser()) canvas.draw()
    if (WogSettingHandler.isDisplayUser()) WogDisplayScreen.openDisplayScreen()
    if (game.user.isGM) WogGMDisplayTabs.addGMDisplayTabs()
}

function onLibWrapperReady() {}

async function onTokenUpdate(token, changes, options, userId) {
    const combat = game.combat
    if (!('hidden' in changes) || !game.user.isGM || !combat) return

    const combatant = combat.combatants.find((c) => c.tokenId === token.id)
    const actor = game.actors.get(token.actorId)
    if (!combatant || !actor || actor.type === 'character') return

    if (combatant.hidden === changes.hidden) return
    await combatant.update({hidden: changes.hidden})
}