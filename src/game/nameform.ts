// The name field on the end screen: a real HTML form over the canvas, so that the
// phone's own keyboard, autocorrect and paste all work.
import { cleanName, NAME_MAX, savedName, saveName } from './scores';
import { tr } from './i18n';

export class NameForm {
  private form: HTMLFormElement | null = null;
  private at = '';
  get open() { return !!this.form; }

  show(onSend: (name: string) => void, onSkip: () => void) {
    this.hide();
    const f = document.createElement('form'), input = document.createElement('input'), row = document.createElement('div');
    const send = document.createElement('button'), skip = document.createElement('button');
    f.className = 'name-form'; f.noValidate = true; f.autocomplete = 'off';
    Object.assign(input, { type: 'text', maxLength: NAME_MAX, placeholder: tr('name.hint'), value: savedName(), autocomplete: 'off', spellcheck: false, enterKeyHint: 'send' });
    input.setAttribute('aria-label', tr('name.label'));
    send.type = 'submit'; send.textContent = tr('name.send'); send.className = 'send';
    skip.type = 'button'; skip.textContent = tr('name.skip');
    row.append(send, skip); f.append(input, row);
    // The game swallows touches and keys on the whole page; not the ones in here.
    for (const e of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'keydown', 'keyup', 'selectstart', 'contextmenu', 'dblclick']) f.addEventListener(e, (ev) => ev.stopPropagation());
    input.addEventListener('input', (e) => { if ((e as InputEvent).isComposing) return; const c = cleanName(input.value); if (c !== input.value) input.value = c; });
    // Out of the way of the on-screen keyboard.
    input.addEventListener('focus', () => document.body.classList.add('typing'));
    input.addEventListener('blur', () => { document.body.classList.remove('typing'); window.scrollTo(0, 0); window.dispatchEvent(new Event('resize')); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = cleanName(input.value).trim();
      if (!name) { input.value = ''; input.focus(); return; }
      saveName(name); this.hide(); onSend(name);
    });
    skip.addEventListener('click', () => { this.hide(); onSkip(); });
    document.body.append(f);
    this.form = f; this.at = '';
  }

  /** Keeps it on its place in the card (CSS pixels of the page). */
  place(x: number, y: number, w: number) {
    const at = `${Math.round(x)},${Math.round(y)},${Math.round(w)}`;
    if (!this.form || at === this.at) return;
    this.at = at;
    const s = this.form.style;
    s.left = `${Math.round(x)}px`; s.top = `${Math.round(y)}px`; s.width = `${Math.round(w)}px`;
  }

  hide() {
    if (!this.form) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    this.form.remove(); this.form = null;
    document.body.classList.remove('typing');
  }
}
