import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Field } from './Field.jsx';

const EDGE = 8;

/** Puts the panel under its field, or above it when there is more room there. */
function place(panel, field) {
  const box = field.getBoundingClientRect();
  const label = field.previousElementSibling;
  const { offsetWidth: width, offsetHeight: height } = panel;
  const fitsBelow = box.bottom + height + EDGE * 2 <= window.innerHeight;
  const top = fitsBelow ? box.bottom + EDGE : label.getBoundingClientRect().top - height - EDGE;
  const within = (value, most) => Math.max(EDGE, Math.min(value, most - EDGE));
  panel.style.top = `${within(top, window.innerHeight - height)}px`;
  panel.style.left = `${within(box.left, window.innerWidth - width)}px`;
}

/**
 * A field that can be typed in, or picked from a panel opened by the button at its end.
 * `children` draws the panel, and receives the props that make a button close it. The panel is a
 * popover, so the browser closes it on Escape or a click elsewhere, and dialogs cannot cut it off.
 */
export function PickerField({ label, icon: Icon, action, width, children, ...props }) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const panel = useRef(null);
  const button = useRef(null);

  useLayoutEffect(() => {
    if (isOpen) place(panel.current, button.current.parentElement);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const follow = () => place(panel.current, button.current.parentElement);
    window.addEventListener('resize', follow);
    // Scrolling does not bubble, so this listens on the way down.
    document.addEventListener('scroll', follow, true);
    return () => {
      window.removeEventListener('resize', follow);
      document.removeEventListener('scroll', follow, true);
    };
  }, [isOpen]);

  return (
    <div>
      <Field
        label={label}
        action={
          <button
            ref={button}
            type="button"
            popoverTarget={id}
            aria-label={`${action}: ${label}`}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-control text-muted hover:text-ink aria-expanded:text-primary"
          >
            <Icon aria-hidden className="size-4" />
          </button>
        }
        {...props}
      />
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="dialog"
        aria-label={label}
        onToggle={(event) => setIsOpen(event.newState === 'open')}
        className={`fixed inset-auto m-0 rounded-xl border border-t-3 border-line border-t-primary bg-surface p-2 text-ink shadow-xl ${width} ${isOpen ? 'picker-panel' : 'opacity-0'}`}
      >
        {isOpen && children({ popoverTarget: id, popoverTargetAction: 'hide' })}
      </div>
    </div>
  );
}
