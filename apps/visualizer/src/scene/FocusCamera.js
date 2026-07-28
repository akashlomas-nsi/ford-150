import gsap from 'gsap';

/**
 * GSAP-driven orbit focus tweens for package inspection.
 */
export class FocusCamera {
  /**
   * @param {import('./TruckScene.js').TruckScene} scene
   */
  constructor(scene) {
    this.scene = scene;
    this._tween = null;
  }

  /**
   * @param {string} focusKey
   * @param {number} [duration=1.1]
   */
  focus(focusKey, duration = 1.1) {
    const presets = this.scene.focusPresets;
    const preset = presets[focusKey] ?? presets.default;
    const { camera, controls } = this.scene;

    if (this._tween) this._tween.kill();

    const state = {
      cx: camera.position.x,
      cy: camera.position.y,
      cz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    };

    const [px, py, pz] = preset.position;
    const [tx, ty, tz] = preset.target;

    this._tween = gsap.to(state, {
      duration,
      ease: 'power2.inOut',
      cx: px,
      cy: py,
      cz: pz,
      tx,
      ty,
      tz,
      onUpdate: () => {
        camera.position.set(state.cx, state.cy, state.cz);
        controls.target.set(state.tx, state.ty, state.tz);
        controls.update();
      },
    });

    return this._tween;
  }

  reset(duration = 1.0) {
    return this.focus('default', duration);
  }
}
