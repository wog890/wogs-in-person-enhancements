import { MODULE_ID } from "../main.js"


// EXPORTS --------------------------------------------------------------------------------

export const FLAGS = {
    ACTOR_THEME: 'actor-theme',
    BIRTHDAY_HERO_POINT: 'birthday-hero-point',
    HAS_SYNCED_ACTORS: 'has-synced-actors',
    SCENE_TYPE: 'scene-type',
    SPLASH_IMAGE: 'splash-image',
    SYNCED_ACTORS: 'synced-actors',
}


export class WogFlagHandler {

    // CONSTRUCTOR ------------------------------------------------------------------------

    constructor() {}


    // STATIC -----------------------------------------------------------------------------

    static addSycnedActor(mainActor, syncedActor) {
        const mainActorSet = new Set(WogFlagHandler.getSyncedActors(mainActor))
        const syncedActorSet = new Set(WogFlagHandler.getSyncedActors(syncedActor))

        mainActorSet.add(syncedActor.id)
        syncedActorSet.add(mainActor.id)

        WogFlagHandler.setActorHasSyncedActors(syncedActor, true)
        WogFlagHandler.setSyncedActors(mainActor, [...mainActorSet])
        WogFlagHandler.setSyncedActors(syncedActor, [...syncedActorSet])
    }

    /**
     * Returns if the provided actor has a birthday hero point
     * 
     * @param {foundry.documents.Actor} actor Actor to be checked
     * @returns True if actor has a birthday hero point and false if not
     */
    static getActorBirthdayHeroPoint(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.BIRTHDAY_HERO_POINT) ?? false
    }
    /**
     * Sets the provided actors birthday hero point flag
     * 
     * @param {foundry.documents.Actor} actor Actor to have flag set on
     * @param {Boolean} flag True if actor has birthday hero point, false if not
     */
    static setActorBirthdayHeroPoints(actor, flag) {
        actor.setFlag(MODULE_ID, FLAGS.BIRTHDAY_HERO_POINT, flag)
    }

    static getActorHasSyncedActors(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.HAS_SYNCED_ACTORS) ?? false
    }
    static setActorHasSyncedActors(actor, flag) {
        return actor.setFlag(MODULE_ID, FLAGS.HAS_SYNCED_ACTORS, flag)
    }

    static getActorTheme(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.ACTOR_THEME) ?? {full: '', short: '', volume: 0.4}
    }
    static setActorTheme(actor, theme) {
        actor.setFlag(MODULE_ID, FLAGS.ACTOR_THEME, theme)
    }

    /**
     * Returns the scene splash image of the provided scene. Defaults to a blank string if no scene splash image is set.
     * Uses the current scene on the canvas if none is provided.
     * 
     * @param {foundry.documents.Scene} [scene = convas.scene] Scene to be checked 
     * @returns String of the slash image source path with defualt of ''
     */
    static getSceneSplashImg(scene) {
        scene = scene ?? canvas.scene
        return scene.getFlag(MODULE_ID, FLAGS.SPLASH_IMAGE) ?? ''
    }

    /**
     * Returns the scene type of the provided scene. Defaults to "battlemap" if no scene type is set.
     * Uses the current scene on the canvas if none is provided.
     * 
     * @param {foundry.documents.Scene} [scene = canvas.scene] Scene to be checked
     * @returns Scene type with default of "battlemap"
     */
    static getSceneType(scene) {
        scene = scene ?? canvas.scene
        const sceneType = scene.getFlag(MODULE_ID, FLAGS.SCENE_TYPE)
        return (sceneType === undefined || sceneType === '') ? 'battlemap' : sceneType
    }

    static getSyncedActors(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.SYNCED_ACTORS) ?? []
    }
    static setSyncedActors(actor, syncedActors) {
        actor.setFlag(MODULE_ID, FLAGS.SYNCED_ACTORS, syncedActors)
    }

    static removeSyncedActor(mainActor, syncedActor) {
        const mainActorSet = new Set(WogFlagHandler.getSyncedActors(mainActor))
        const syncedActorSet = new Set(WogFlagHandler.getSyncedActors(syncedActor))

        mainActorSet.delete(syncedActor.id)
        syncedActorSet.delete(mainActor.id)

        if (syncedActorSet.size === 0) WogFlagHandler.setActorHasSyncedActors(syncedActor, false)
        WogFlagHandler.setSyncedActors(mainActor, [...mainActorSet])
        WogFlagHandler.setSyncedActors(syncedActor, [...syncedActorSet])
    }


    // PRIVATE ----------------------------------------------------------------------------

}