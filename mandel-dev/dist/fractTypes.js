// src/fractTypes.ts - V1.2 - copyright LeFractiste 2026
/** Helper pour cFract & assistance LLM : définit les interfaces de l'application.
 * @todo 1: trop gros déjà ! (analyser si on peut rétrocéder les sous-interfaces aux fichiers des sous-classes)
 * @todo 2: supprimer les accès perturbants (pour la console, pour le recalcul...)
 * @todo 2: définir les interfaces associées au code Rust et aux calculs distribués partout, y compris les outputs (distance/potential -> palette)
 * V1.1: homogène et global / complet  / appliqué - et bouge !
 * intégré params.isJulia à la place de typeName
 * intégré ITestable
 * V1.0: homogène et global
 * Accès des sous-classes via IParent et IParams. Eviter les accès profonds !
 */
// #region Coding
export const APP_DATA = {
    /** // Payload=5: [iter, iterSmooth, zN_re, zN_im, distance/escape angle] */
    PAYLOAD_SIZE: 5,
    /** LUTSIZE - number of colors - lut.length:LUTSIZE*4 */
    LUTSIZE: 64, //256 is nice
    small_diameter: 10,
    handle_diameter: 20
};
//# sourceMappingURL=fractTypes.js.map