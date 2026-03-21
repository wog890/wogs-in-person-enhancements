import { WogFlagHandler } from "../handlers/wog-flag-handler.js"
import { SETTINGS, WogSettingHandler } from "../handlers/wog-setting-handler.js"
import { MODULE_ID } from "../main.js"
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api


export class WogDisplayScreen extends HandlebarsApplicationMixin(ApplicationV2) {

    // STATIC -----------------------------------------------------------------------

    /** @override */
    static DEFAULT_OPTIONS = {
        classes: ['wog-display-screen'],
        id: 'wog-display-screen',
        position: {
            height: window.screen.availHeight,
            left: 0,
            top: 0,
            width: window.screen.availWidth
        },
        tag: 'div',
        window: {
            frame: false,
            icon: null,
            positioned: true,
            resizable: true,
            title: 'Wog Display Screen'
        }
    }
    /** @override */
    static PARTS = {
        main: {
            template: 'modules/wogs-in-person-enhancements/templates/wog-display-screen.hbs'
        }
    }
    /** @type {WogDisplayScreen} */
    static instance


    static async openDisplayScreen() {
        if (!this.instance) this.instance = new WogDisplayScreen()
        await this.instance.render(true)
        this.instance.muteDisplayScreenUser()
        PopoutModule.popoutApp(this.instance)
    }


    // GET/SET ----------------------------------------------------------------------

    get node() {
        return this._popedOutNode
    }
    set node(node) {
        this._popedOutNode = node
    }


    // PUBLIC -----------------------------------------------------------------------

    addPlayerActorToTracker(actorId) {
        this._playerActorTracker.add(actorId)
        this.render()
    }
    
    clearShownImage() {
        this.render()
    }

    /** @override */
    close(options = {}) {
        if (this._displayHooks) {
            this._displayHooks.forEach((id) => Hooks.off(id))
            this._displayHooks = null
        }
        return super.close(options)
    }

    muteDisplayScreenUser() {
        if (!WogSettingHandler.getSetting(SETTINGS.MUTE_DISPLAY_USER)) return

        game.settings.set('core', 'globalPlaylistVolume', 0)
        game.settings.set('core', 'globalAmbientVolume', 0)
        game.settings.set('core', 'globalInterfaceVolume', 0)
    }

    removePlayerActorFromTracker(actorId) {
        this._playerActorTracker.delete(actorId)
        this.render()
    }

    replacePlayerActorInTracker(fromId, toId) {
        const newTracker = new Set()

        for (const actorId of this._playerActorTracker) {
            newTracker.add((actorId === fromId) ? toId : actorId)
        }
        this._playerActorTracker = newTracker
        this.render()
    }

    showImage(img) {
        this._showToPlayersURL = img
        this.render()
    }


    // PRIVATE ----------------------------------------------------------------------

    _displayHooks
    _initialized = false
    _playerActorTracker = new Set()
    _popedOutNode
    _showToPlayersURL = ''


    /** @override */
    _onRender(context, options) {
        super._onRender(context, options)
        this._setHooks()

        if (game.combat?.active && this._popedOutNode) {
            this._popedOutNode.getElementsByClassName('wog-active')[0].scrollIntoView()
        }
    }

    /** @override */
    async _prepareContext() {
        let splashImg = WogFlagHandler.getSceneSplashImg(game.scenes.current)
        if (splashImg === '') splashImg = WogSettingHandler.getSetting(SETTINGS.DEFAULT_SPLASH) ?? ''

        return (game.combat?.active)
                ? this._prepareCombatContext(splashImg)
                : this._prepareDefaultContext(splashImg)
    }

    _prepareCombatContext(splashImg) {
        const combatants = game.combat?.turns ?? []
        let focusedImg = ''

        for (let i=0, l=combatants.length; i<l; i++) {
            const combatant = combatants[i]
            
            combatant.isPlayer = (combatant.actor.type === 'character')
            combatant.showHP = !combatant.isPlayer

            this._setCombatantActiveType(combatant)
            if (combatant.isPlayer) this._setCombatantHeroPoints(combatant)
            else this._setCombatantHealthBar(combatant)

            this._setCombatantHidden(combatant)
            if (combatant.activeType !== '') focusedImg = this._setFocusedImageCombat(combatant)
        }

        this._showToPlayersURL = ''

        return {
            combat: game.combat,
            combatActive: true,
            combatants,
            focusedImg,
            hasFocusedImg: (focusedImg !== ''),
            splashImg, 
        }
    }

    _prepareDefaultContext(splashImg) {
        const focusedPlayerActors = []
        const focusedImg = this._showToPlayersURL ?? ''

        this._showToPlayersURL = ''

        if (this._playerActorTracker.size === 0 && !this._initialized) {
            this._playerActorTracker = new Set(WogSettingHandler.getSetting(SETTINGS.DEFAULT_FOCUSED_ACTORS))
        }
        this._initialized = true
        
        for (const actorId of this._playerActorTracker) {
            const actor = game.actors.get(actorId)

            if (actor) {
                const heroPoints = actor.system.resources?.heroPoints?.value ?? 0
                focusedPlayerActors.unshift({
                    name: actor.name,
                    heroPoints: {
                        birthday: WogFlagHandler.getActorBirthdayHeroPoint(actor),
                        one: (heroPoints > 0),
                        three: (heroPoints > 2),
                        two: (heroPoints > 1),
                    }
                })
            }
        }

        return {
            combatActive: false,
            focusedImg,
            focusedPlayerActors,
            hasFocusedImg: (focusedImg !== ''),
            splashImg,
        }
    }

    _setCombatantActiveType(combatant) {
        if (!game.combat.combatant) {
            combatant.activeType = ''
        }
        else {
            combatant.activeType = (combatant.tokenId !== game.combat.combatant.tokenId) ? '' :
                    (combatant.actor.system.details.alliance === 'opposition') ? 'active-enemy' :
                    (combatant.actor.system.details.alliance === 'party') ? 'active-friend' : 'active-neutral'
        }
    }

    _setCombatantHealthBar(combatant) {
        const maxHP = combatant.actor.system.attributes.hp.max + combatant.actor.system.attributes.hp.temp
        const currentHP = combatant.actor.system.attributes.hp.value + combatant.actor.system.attributes.hp.temp

        combatant.health = {currentHP, maxHP}
        combatant.healthBar = []
        for (let i=0, l=10; i<l; i++) {
            combatant.healthBar.push({
                type: (currentHP > maxHP / 10 * i)
                        ? ((currentHP > maxHP / 3 * 2)
                                ? 'healthy'
                                : ((currentHP > maxHP / 3) ? 'harmed' : 'hurt'))
                        : ''
            })
        }
    }

    _setCombatantHeroPoints(combatant) {
        const heroPoints = combatant.actor.system.resources?.heroPoints?.value ?? 0

        combatant.heroPoints = {
            birthday: WogFlagHandler.getActorBirthdayHeroPoint(combatant.actor),
            one: (heroPoints > 0),
            three: (heroPoints > 2),
            two: (heroPoints > 1),
        }
    }

    _setCombatantHidden(combatant) {
        if (combatant.defeated) {
            combatant.hidden = true
        }
        else if (!combatant.isPlayer) {
            if (combatant.activeType === '' && combatant.actor.type === 'npc'
                    && combatant.flags.pf2e.roundOfLastTurn === null
                    && combatant.health.currentHP === combatant.health.maxHP) {
                combatant.hidden = true
            }
        }
    }

    _setFocusedImageCombat(activeCombatant) {
        if (this._showToPlayersURL !== '') return this._showToPlayersURL
        return (activeCombatant.hidden) ? '' : activeCombatant.actor?.img ?? ''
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