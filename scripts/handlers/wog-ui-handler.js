import { MODULE_ID } from "../main.js"
import { logToConsole } from "../utils.js"
import { WogDisplayScreen } from "../ui/wog-display-screen.js"
import { FLAGS, WogFlagHandler } from "./wog-flag-handler.js"
import { SETTINGS, WogSettingHandler } from "./wog-setting-handler.js"
import { SOCKET_TYPES, WogSocketHandler } from "./wog-socket-handler.js"
import { WogGMDisplayTabs } from "../ui/wog-gm-display-tabs.js"


// PUBLIC -------------------------------------------------------------------------------

export function hideAndBlockUI() {
    blockChatPopouts()
    hideGMChatInput()

    blockImagePopouts()

    hideSidebars()
    hideTabletopUI()
}

export function registerAfterInitUIModifiers() {
    Hooks.on('getSceneControlButtons', modifySceneControls)
}

export function registerAfterReadyUIModifiers() {
    Hooks.on('renderCharacterSheetPF2e', modifyCharacterSheetPF2e)
    Hooks.on('renderSceneConfig', modifySceneConfig)

    addGMDisplayScreenButtons()
}


// PRIVATE ------------------------------------------------------------------------------

function addActorImgClick() {

}

function addGMDisplayScreenButtons() {
    if (!game.user.isGM) return

    const showImageBtn = document.createElement('button')
    const clearImageBtn = document.createElement('button')

    showImageBtn.type = 'button'
    showImageBtn.classList.add('ui-control', 'icon', 'fa-solid', 'fa-image')
    showImageBtn.style.marginBottom = '0.6rem'
    showImageBtn.ariaPressed = false
    showImageBtn.dataset.tooltip = 'Show selected token image on display screen'
    showImageBtn.ariaLabel = 'Show selected token image on display screen'
    showImageBtn.onclick = () => {
        const tokens = canvas.tokens.controlled
        if (tokens.length <= 0) return
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.SHOW_IMAGE, tokens[0].actor.img)
    }

    clearImageBtn.type = 'button'
    clearImageBtn.classList.add('ui-control', 'icon', 'fa-solid', 'fa-image-slash')
    clearImageBtn.ariaPressed = false
    clearImageBtn.dataset.tooltip = 'Clear display screen image'
    clearImageBtn.ariaLabel = 'Clear display screen image'
    if (!WogSettingHandler.getSetting(SETTINGS.REMOVE_GM_MESSAGE_INPUT)) {
        clearImageBtn.style.marginBottom = '1rem'
    }
    clearImageBtn.onclick = () => {
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.CLEAR_SHOWN_IMAGE)
    }

    document.querySelector('#chat-controls')?.prepend(showImageBtn, clearImageBtn)
}

function blockChatPopouts() {
    if (!WogSettingHandler.shouldBlockChatFeatures()) return

    libWrapper.register(MODULE_ID, 'CONFIG.ChatMessage.documentClass.prototype.renderHTML', function() {
        logToConsole(`Blocking popup chat message.`)
    }, 'OVERRIDE')
}

function blockImagePopouts() {
    if (!WogSettingHandler.shouldBlockImagePopouts()) return

    libWrapper.register(MODULE_ID, 'foundry.applications.apps.ImagePopout.prototype.render', async function(wrapper, ...args) {
        args[0] = false
        const popout = await wrapper(...args)
        if (WogSettingHandler.isDisplayUser()) {
            WogDisplayScreen.instance.showImage(popout.options.src)
        }
    }, 'WRAPPER')
}

function hideGMChatInput() {
    if (!game.user.isGM || !WogSettingHandler.getSetting(SETTINGS.REMOVE_GM_MESSAGE_INPUT)) return

    document.querySelector('#chat-message')?.classList.add('wog-hidden')
    document.querySelector('#roll-privacy')?.classList.add('wog-hidden')
    document.querySelector('#control-buttons')?.classList.add('wog-hidden')
}

function hideSidebars() {
    if (WogSettingHandler.shouldBlockChatFeatures()) {
        document.querySelectorAll('[data-tab="chat"]').forEach((element) => {
            element.classList.add('wog-hidden')
        })
    }

    if (WogSettingHandler.isTabletopUser()) {
        document.querySelector('#sidebar-tabs')?.classList.add('wog-sidbar-tabs')

        document.querySelectorAll(`[data-tab="combat"], [data-tab="scenes"],
                [data-tab="actors"], [data-tab="items"], [data-tab="journal"],
                [data-tab="tables"], [data-tab="cards"], [data-tab="macros"],
                [data-tab="compendium"]`).forEach((element) => element.classList.add('wog-hidden'))
    }
}

function hideTabletopUI() {
    if (!WogSettingHandler.isTabletopUser()) return

    document.querySelectorAll(`#players, #hotbar, #navigation, #controls, #logo,
            #notifications, #ui-left, #ui-middle, #chat-bubbles, #tooltip,
            #chat-message, #roll-privacy, #control-buttons`)
            .forEach((element) => element.classList.add('wog-hidden'))
}

function modifyCharacterSheetPF2e(charSheet, html, data) {
    const birthdayHeroPoint = WogFlagHandler.getActorBirthdayHeroPoint(charSheet.actor)
    const birthdayHeroPointToggle = document.createElement('i')

    birthdayHeroPointToggle.classList.add('wog-birthday-hero-point-toggle', 'fa-cake-candles')
    birthdayHeroPointToggle.classList.add((birthdayHeroPoint) ? 'fa-solid' : 'fa-regular')

    birthdayHeroPointToggle.onclick = () => {
        WogFlagHandler.setActorBirthdayHeroPoints(charSheet.actor, !birthdayHeroPoint)
    }

    html.find('.dots').append(birthdayHeroPointToggle)


    const theme = WogFlagHandler.getActorTheme(charSheet.actor)
    const themeSection = $(`
        <div class="subsection theme">
            <header>
                <span>Theme</span>
            </header>

            <div class="form-group">
                <label>Full Theme</label>
                <div class="form-fields">
                    <input type="text" name="theme-full" value="${theme.full}" />
                    <button type="button" class="wog-file-picker" data-type="audio">
                    <i class="fas fa-file-import"></i>
                    </button>
                </div>
            </div>

            <div class="form-group">
                <label>Short Clip</label>
                <div class="form-fields">
                    <input type="text" name="theme-short" value="${theme.short}" />
                    <button type="button" class="wog-file-picker" data-type="audio">
                    <i class="fas fa-file-import"></i>
                    </button>
                </div>
            </div>

            <div class="form-group">
                <label>Volume</label>
                <div class="form-fields">
                    <input type="range" name="theme-volume" min="0" max="1" step="0.05" value="${theme.volume}">
                    <span>${Math.round(theme.volume*100)}%</span>
                </div>
            </div>
        </div>
    `)

    const hasSyncedActors = WogFlagHandler.getActorHasSyncedActors(charSheet.actor)
    const syncedActors = new Set(WogFlagHandler.getSyncedActors(charSheet.actor))
    const syncedActorsSection = $(`
        <div class="subsection synced-actors">
            <header>
                <span>Synced Actors</span>
            </header>

            <div class="form-group">
                <label>Has Synced Actors</label>
                <div class="form-fields">
                    <input type="checkbox" name="has-synced-actors" ${hasSyncedActors ? 'checked' : ''} />
                </div>
            </div>

            <div id="to-sync-actor-list" style="flex-direction: column;"></div>
        </div>
    `)

    html.find('.tab.character')?.append(themeSection, syncedActorsSection)

    if (hasSyncedActors) {
        const actorList = syncedActorsSection.find('#to-sync-actor-list')

        game.actors.filter(actor => actor.type === 'character').sort((a, b) => a.name.localeCompare(b.name)).forEach((actor) => {
            if (actor.id !== charSheet.actor.id) {
                const actorSelection = $(`
                    <div class="form-group">
                        <img src="${actor.img}" style="margin-right: 2rem; max-width: 5rem;" />
                        <label>${actor.name}</label>
                        <div class="form-fields">
                            <input type="checkbox" name="synced-actor-choice-${actor.id}" data-actor-id="${actor.id}"
                                    ${syncedActors.has(actor.id) ? 'checked' : ''} />
                        </div>
                    </div>
                `)
                actorList.append(actorSelection)
            }
        })
    }

    themeSection.find('.wog-file-picker')?.click(function () {
        const input = $(this).siblings('input')[0]

        const picker = new foundry.applications.apps.FilePicker({
            current: input.value,
            type: 'audio',
            callback: (path) => {
                input.value = path
                input.dispatchEvent(new Event('change'))
            }
        }).browse()
    })

    themeSection.find('input').on('change', async () => {
        const full = themeSection.find('[name="theme-full"]').val()
        const short = themeSection.find('[name="theme-short"]').val()
        const volume = Number(themeSection.find('[name="theme-volume"]').val())

        await charSheet.actor.setFlag(MODULE_ID, FLAGS.ACTOR_THEME, {full, short, volume})
    })

    syncedActorsSection.find('input').on('change', (event) => {
        const checked = event.target.checked

        if (event.target.name === 'has-synced-actors') {
            if (checked !== hasSyncedActors) {
                WogFlagHandler.setActorHasSyncedActors(charSheet.actor, checked)
                charSheet.render(true)
            }
        } else {
            debugger
            const syncActor = game.actors.get(event.target.dataset.actorId)
            if (checked) WogFlagHandler.addSycnedActor(charSheet.actor, syncActor)
            else WogFlagHandler.removeSyncedActor(charSheet.actor, syncActor)
        }
    })
}

function modifySceneConfig(sceneConfig) {
    // SCENE TYPE -----------------------------------------------------
    const sceneType = WogFlagHandler.getSceneType(sceneConfig.document)
    const sceneTypeElement = document.createElement('div')

    sceneTypeElement.classList.add('form-group')
    sceneTypeElement.innerHTML = `
        <label>Scene Type</label>
        <div class="form-fields">
            <select name="flags.${MODULE_ID}.${FLAGS.SCENE_TYPE}">
                <option value="battlemap" ${(sceneType === 'battlemap' ? 'selected' : '')}>Battlemap</option>
                <option value="landingPage" ${(sceneType === 'landingPage' ? 'selected' : '')}>Landing Page</option>
                <option value="map" ${(sceneType === 'map' ? 'selected' : '')}>Map</option>
            </select>
        </div>
        <p class="hint">Adjusts scroll and zoom settings on tabletop display. Battlemap: fixed zoom with pan allowed; Landing Page and Map: zoom and pan allowed.</p>
    `

    document.getElementsByName('name')[0]?.closest('.form-group')?.after(sceneTypeElement)


    // SPLASH IMAGE ---------------------------------------------------
    const splashImg = WogFlagHandler.getSceneSplashImg(sceneConfig.document)
    const splashImgElement = document.createElement('div')

    splashImgElement.classList.add('form-group')
    splashImgElement.innerHTML = `
        <label>Splash Image</label>
        <div class="form-fields">
            <file-picker name="flags.${MODULE_ID}.${FLAGS.SPLASH_IMAGE}" type="image" value="${splashImg}"></file-picker>
        </div>
        <p class="hint">Image shown on display screen when this scene is active.</p>
    `

    document.getElementsByName('background.src')[0]?.closest('.form-group')?.after(splashImgElement)
}

function modifySceneControls(controls) {
    if (!game.user.isGM) return

    const customControlLayer = {
        activeTool: 'wogDummy',
        icon: 'fa-solid fa-image',
        name: 'wogDisplayControls',
        title: 'Wog Display Controls',
        tools: {
            wogDummy: {
                name: 'Wog Dummy',
                order: 6,
                visible: true,
            },
            showImg: {
                button: true,
                icon: 'fa-solid fa-image',
                name: 'showImg',
                order: 0,
                title: 'Show Image',
                visible: true,
                onChange: () => {
                    const tokens = canvas.tokens.controlled
                    if (tokens.length <= 0) return
                    WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.SHOW_IMAGE, tokens[0].actor.img)
                }
            },
            clearImg: {
                button: true,
                icon: 'fa-solid fa-image-slash',
                name: 'clearImg',
                order: 1,
                title: 'Clear Image',
                visible: true,
                onChange: () => {
                    WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.CLEAR_SHOWN_IMAGE)
                }
            },
            addFocusedActor: {
                button: true,
                icon: 'fa-solid fa-user-plus',
                name: 'addFocusedActor',
                order: 2,
                title: 'Add Focused Actor',
                visible: true,
                onChange: () => {
                    const tokens = canvas.tokens.controlled
                    if (tokens.length <= 0) return
                    const token = tokens[0]
                    if (token.actor.type !== 'character') return
                    WogGMDisplayTabs.instance.addPlayerActorToTracker(token.actor.id)
                    WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.ADD_FOCUSED_ACTOR, token.actor.id)
                }
            },
            removeFocusedActor: {
                button: true,
                icon: 'fa-solid fa-user-minus',
                name: 'removeFocusedActor',
                order: 3,
                title: 'Remove Focused Actor',
                visible: true,
                onChange: () => {
                    const tokens = canvas.tokens.controlled
                    if (tokens.length <= 0) return
                    const token = tokens[0]
                    if (token.actor.type !== 'character') return
                    WogGMDisplayTabs.instance.removePlayerActorFromTracker(token.actor.id)
                    WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.REMOVE_FOCUSED_ACTOR, token.actor.id)
                }
            },
            swapFocusedActor: {
                button: true,
                icon: 'fa-duotone fa-solid fa-swap',
                name: 'swapFocusedActor',
                order: 4,
                title: 'Swap Focused Actor',
                visible: true,
                onChange: () => {}
            },
            setDefaultFocusedActors: {
                button: true,
                icon: 'fa-solid fa-users',
                name: 'setDefaultFocusedActors',
                order: 5,
                title: 'Set Current Focused Actors as Default',
                visible: true,
                onChange: () => {
                    WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.SAVE_CURRENT_FOCUSED_ACTOR_LIST)
                }
            }
        }
    }

    controls.wogDisplayControls = customControlLayer
}