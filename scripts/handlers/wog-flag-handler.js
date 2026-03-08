import { MODULE_ID } from "../main.js"


// EXPORTS --------------------------------------------------------------------------------

export const FLAGS = {
    ACTOR_THEME: 'actor-theme',
    BIRTHDAY_HERO_POINT: 'birthday-hero-point',
    SCENE_TYPE: 'scene-type',
    SPLASH_IMAGE: 'splash-image',
}


export class WogFlagHandler {

    // CONSTRUCTOR ------------------------------------------------------------------------

    constructor() {}


    // STATIC -----------------------------------------------------------------------------

    /**
     * Returns if the provided actor has a birthday hero point
     * 
     * @param {foundry.documents.Actor} actor Actor to be checked
     * @returns True if actor has a birthday hero point and false if not
     */
    static getActorBirthdayHeroPoint(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.BIRTHDAY_HERO_POINT) ?? false
    }

    static getActorTheme(actor) {
        return actor.getFlag(MODULE_ID, FLAGS.ACTOR_THEME) ?? {full: '', short: '', volume: 0.4}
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

    /**
     * Sets the provided actors birthday hero point flag
     * 
     * @param {foundry.documents.Actor} actor Actor to have flag set on
     * @param {Boolean} flag True if actor has birthday hero point, false if not
     */
    static setActorBirthdayHeroPoints(actor, flag) {
        actor.setFlag(MODULE_ID, FLAGS.BIRTHDAY_HERO_POINT, flag)
    }

    static setActorTheme(actor, theme) {
        actor.setFlag(MODULE_ID, FLAGS.ACTOR_THEME, theme)
    }


    // PRIVATE ----------------------------------------------------------------------------

}