import { WogFlagHandler } from "../handlers/wog-flag-handler.js"
import { SETTINGS, WogSettingHandler } from "../handlers/wog-setting-handler.js"
import { SOCKET_TYPES, WogSocketHandler } from "../handlers/wog-socket-handler.js"
import { MODULE_ID } from "../main.js"
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api


export class WogGMDisplayTabs extends HandlebarsApplicationMixin(ApplicationV2) {

    // STATIC -----------------------------------------------------------------------

    /** @override */
    static DEFAULT_OPTIONS = {
        actions: {
            addActorToDisplayTabs: WogGMDisplayTabs.addActorToDisplayTabs,
            addHeroPoint: WogGMDisplayTabs.addHeroPoint,
            hideControls: WogGMDisplayTabs.hideControls,
            hideGMDisplayTabs: WogGMDisplayTabs.hideGMDisplayTabs,
            removeActorFromDisplayTabs: WogGMDisplayTabs.removeActorFromDisplayTabs,
            saveCurrentActorList: WogGMDisplayTabs.saveCurrentActorList,
            swapActors: WogGMDisplayTabs.swapActors,
            toggleAddActorList: WogGMDisplayTabs.toggleAddActorList,
            toggleHeroBirthdayPoint: WogGMDisplayTabs.toggleHeroBirthdayPoint,
            toggleRemoveActorList: WogGMDisplayTabs.toggleRemoveActorList,
            toggleSyncedActorList: WogGMDisplayTabs.toggleSyncedActorList,
        },
        classes: ['wog-gm-display-tabs'],
        id: 'wog-gm-display-tabs',
        tag: 'div',
        window: {
            frame: false,
            icon: null,
            positioned: true,
            resizable: false
        }
    }
    /** @override */
    static PARTS = {
        main: {
            template: 'modules/wogs-in-person-enhancements/templates/wog-gm-display-tabs.hbs'
        }
    }
    /** @type {WogGMDisplayTabs} */
    static instance


    static addActorToDisplayTabs(event, target) {
        const actorId = target.dataset.actorId ?? ''
        WogGMDisplayTabs.instance.addPlayerActorToTracker(actorId)
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.ADD_FOCUSED_ACTOR, actorId)
        
        WogGMDisplayTabs.instance.startOpen = {addActorList: true}
        WogGMDisplayTabs.instance.render()
    }
    
    static async addGMDisplayTabs() {
        if (!this.instance) this.instance = new WogGMDisplayTabs()
        await this.instance.render(true)
    }

    static async addHeroPoint(event, target) {
        const actor = game.actors.get(target.dataset.actorId)
        const theme = WogFlagHandler.getActorTheme(actor)
        
        await actor.update({
            'system.resources.heroPoints.value': Math.min(
                (actor.system.resources.heroPoints.value ?? 0) + 1,
                (actor.system.resources.heroPoints.max ?? 3)
            )
        })
        WogGMDisplayTabs.instance.render()

        if (!theme?.short) return
        for (const sound of game.audio.playing.values()) {
            if (sound.src === theme.short) return
        }

        AudioHelper.play({
            autoplay: true,
            channel: 'music',
            src: theme.short,
            volume: theme.volume ?? 0.4
        }, true)
    }

    static hideControls(event, target) {
        WogGMDisplayTabs.instance.hideControls = true
        WogGMDisplayTabs.instance.render()
    }

    static hideGMDisplayTabs(event, target) {
        WogGMDisplayTabs.instance.close()
    }

    static removeActorFromDisplayTabs(event, target) {
        const actorId = target.dataset.actorId ?? ''
        WogGMDisplayTabs.instance.removePlayerActorFromTracker(actorId)
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.REMOVE_FOCUSED_ACTOR, actorId)

        WogGMDisplayTabs.instance.startOpen = {removeActorList: true}
        WogGMDisplayTabs.instance.render()
    }

    static saveCurrentActorList(event, target) {
        game.settings.set(MODULE_ID, SETTINGS.DEFAULT_FOCUSED_ACTORS, [...this._playerActorTracker])
        ui.notifications.success(`Current focused actor list saved as default.`)
    }

    static swapActors(event, target) {
        WogGMDisplayTabs.instance.swapPlayerActorsFromTracker(target.dataset.actorIdFrom, target.dataset.actorIdTo)
        WogSocketHandler.getSocketHandler().emit(SOCKET_TYPES.REPLACE_FOCUSED_ACTOR, {
            from: target.dataset.actorIdFrom, to: target.dataset.actorIdTo
        })

        WogGMDisplayTabs.instance.render()
    }

    /**
     * 
     * @param {*} event 
     * @param {HTMLElement} target 
     */
    static toggleAddActorList(event, target) {
        document.querySelector('#wog-remove-actor-list')?.classList.remove('open')

        document.querySelector('#wog-add-actor-list')?.classList.toggle('open')
    }

    static toggleHeroBirthdayPoint(event, target) {
        const actor = game.actors.get(target.dataset.actorId)
        const birthdayHeroPoint = target.dataset.hero === 'true'
        WogFlagHandler.setActorBirthdayHeroPoints(actor, !birthdayHeroPoint)
        WogGMDisplayTabs.instance.render()
    }

    static toggleRemoveActorList(event, target) {
        document.querySelector('#wog-add-actor-list')?.classList.remove('open')

        document.querySelector('#wog-remove-actor-list')?.classList.toggle('open')
    }

    static toggleSyncedActorList(event, target) {
        document.querySelector(`#wog-synced-actor-list-${target.dataset.actorId}`)?.classList.toggle('open')
    }


    // PUBLIC -----------------------------------------------------------------------

    hideControls = false
    startOpen = {}

    
    addPlayerActorToTracker(actorId) {
        this._playerActorTracker.add(actorId)
    }

    /** @override */
    close(options = {}) {
        if (this._displayHooks) {
            this._displayHooks.forEach((id) => Hooks.off(id))
            this._displayHooks = null
        }
        return super.close(options)
    }

    isActorActive(actorId) {
        return this._playerActorTracker.has(actorId)
    }

    removePlayerActorFromTracker(actorId) {
        this._playerActorTracker.delete(actorId)
    }

    swapPlayerActorsFromTracker(fromId, toId) {
        const newTracker = new Set()

        for (const actorId of this._playerActorTracker) {
            newTracker.add((actorId === fromId) ? toId : actorId)
        }
        this._playerActorTracker = newTracker
    }


    // PRIVATE ----------------------------------------------------------------------

    _initialized = false
    _displayHooks
    _playerActorTracker = new Set()


    /** @override */
    _insertElement(element) {
        document.body.querySelector('#ui-top')?.prepend(element)
    }

    /** @override */
    _onRender(context, options) {
        super._onRender(context, options)
        this._setHooks()

        this.element.querySelectorAll('.wog-hero-point-modifier').forEach((element) => {
            element.addEventListener('pointerdown', async (event) => {
                if (event.button !== 2) return
                const actor = game.actors.get(event.target.dataset.actorId)
        
                await actor.update({
                    'system.resources.heroPoints.value': Math.max(
                        (actor.system.resources.heroPoints.value ?? 0) - 1,
                        0
                    )
                })
                WogGMDisplayTabs.instance.render()
            })
        })
    }

    /** @override */
    async _prepareContext() {
        const focusedPlayerActors = []
        const removablePlayerActors = []
        const selectablePlayerActors = game.actors
            .filter((a) => {return (a.type ==='character' && !this._playerActorTracker.has(a.id))})
            .map((a) => {return {id: a.id, name: a.name}})
            .sort((a, b) => a.name.localeCompare(b.name))

        const startOpen = this.startOpen
        this.startOpen = {}

        if (this._playerActorTracker.size === 0 && !this._initialized) {
            this._playerActorTracker = new Set(WogSettingHandler.getSetting(SETTINGS.DEFAULT_FOCUSED_ACTORS))
        }
        this._initialized = true
        
        for (const actorId of this._playerActorTracker) {
            const actor = game.actors.get(actorId)

            if (actor) {
                const heroPoints = actor.system.resources?.heroPoints?.value ?? 0
                focusedPlayerActors.push({
                    hasSyncedActors: WogFlagHandler.getActorHasSyncedActors(actor),
                    id: actorId,
                    name: actor.name,
                    syncedActors: WogFlagHandler.getSyncedActors(actor).map((toActorId) => {
                        return {idFrom: actorId, idTo: toActorId, nameTo: game.actors.get(toActorId).name}
                    }),
                    heroPoints: {
                        birthday: WogFlagHandler.getActorBirthdayHeroPoint(actor),
                        one: (heroPoints > 0),
                        three: (heroPoints > 2),
                        two: (heroPoints > 1),
                    }
                })

                removablePlayerActors.push({id: actorId, name: actor.name})
            }
        }

        return {
            focusedPlayerActors,
            hasActors: (focusedPlayerActors.length > 0),
            hideControls: this.hideControls,
            removablePlayerActors: removablePlayerActors.sort((a, b) => a.name.localeCompare(b.name)),
            selectablePlayerActors,
            startOpen,
        }
    }

    _setHooks() {
        this._displayHooks ??= [
            Hooks.on('combatStart', () => this.render()),
            Hooks.on('deleteCombat', () => this.render()),
            Hooks.on('updateActor', () => this.render()),
            Hooks.on('updateCombat', () => this.render()),
            Hooks.on('updateCombatant', () => this.render()),
            Hooks.on('updateScene', () => this.render()),
        ]
    }

}