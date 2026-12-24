import { Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';

const two = (number) => String(number).padStart(2, '0');
// Follows the device, as the box itself does.
const hasHalves = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
const hours = hasHalves
  ? [
      12,
      ...Array(11)
        .keys()
        .map((i) => i + 1),
    ]
  : [...Array(24).keys()];
const minutes = [...Array(12).keys()].map((i) => i * 5);

/** One scrolling list. The arrow keys move through it, and Tab moves to the next list. */
function Column({ label, options, chosen, start, onChoose, format = two }) {
  const list = useRef(null);
  const chosenAt = options.indexOf(chosen);
  const stopAt = chosenAt === -1 ? Math.max(0, options.indexOf(start)) : chosenAt;

  useEffect(() => {
    const option = list.current.children[stopAt];
    list.current.scrollTop = option.offsetTop - (list.current.clientHeight - 40) / 2;
    // Only when it opens, so choosing does not move the list under the pointer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function moveFocus(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [...list.current.children];
    items.at((items.indexOf(document.activeElement) + step) % items.length).focus();
  }

  return (
    <div
      ref={list}
      role="group"
      aria-label={label}
      onKeyDown={moveFocus}
      className="relative h-52 flex-1 scrollbar-none overflow-y-auto overscroll-contain"
    >
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          tabIndex={index === stopAt ? 0 : -1}
          aria-pressed={option === chosen}
          onClick={() => onChoose(option)}
          className="block h-10 w-full rounded-control tabular-nums transition-colors hover:bg-primary/15 aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-on-primary"
        >
          {format(option)}
        </button>
      ))}
    </div>
  );
}

function split(time) {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
}

/**
 * A time that can be typed, or picked from a list. `value` is HH:MM or null. `start` is the time
 * the list opens at when there is none. `align` keeps the list on the screen.
 */
export function TimeField({ label, value, start, onChange, align = 'left', error }) {
  const [isOpen, setIsOpen] = useState(false);
  const area = useRef(null);
  const chosen = value ? split(value) : {};
  const opening = split(value ?? start);

  useEffect(() => {
    if (!isOpen) return undefined;
    area.current.querySelector('[role=dialog]').scrollIntoView({ block: 'nearest' });
    const closeOutside = (event) => !area.current.contains(event.target) && setIsOpen(false);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    area.current.querySelector('[aria-haspopup]').focus();
  }

  const isAfternoon = (hour) => hour >= 12;
  const choose = (parts) => {
    const { hour, minute } = { ...opening, ...parts };
    onChange(`${two(hour)}:${two(minute)}`);
  };
  const onFace = (hour) => (hour === undefined ? hour : hasHalves ? hour % 12 || 12 : hour);
  const fromFace = (hour) =>
    hasHalves ? (hour % 12) + (isAfternoon(opening.hour) ? 12 : 0) : hour;

  return (
    <div
      ref={area}
      className="relative"
      onKeyDown={(event) => event.key === 'Escape' && isOpen && close()}
    >
      <Field
        label={label}
        type="time"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
        error={error}
        action={
          <button
            type="button"
            aria-label={`Choose a time: ${label}`}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-control text-muted hover:text-ink aria-expanded:text-primary"
          >
            <Clock aria-hidden className="size-4" />
          </button>
        }
      />
      {isOpen && (
        <div
          role="dialog"
          aria-label={label}
          className={`time-panel absolute scroll-mb-24 top-[4.75rem] z-10 w-52 rounded-xl border border-t-3 border-line border-t-primary bg-surface p-2 shadow-xl ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          <div className="flex gap-1.5">
            <Column
              label="Hour"
              options={hours}
              chosen={onFace(chosen.hour)}
              start={onFace(opening.hour)}
              onChoose={(hour) => choose({ hour: fromFace(hour) })}
              format={hasHalves ? String : two}
            />
            <Column
              label="Minute"
              options={minutes}
              chosen={chosen.minute}
              start={opening.minute - (opening.minute % 5)}
              onChoose={(minute) => choose({ minute })}
            />
            {hasHalves && (
              <Column
                label="Morning or afternoon"
                options={['AM', 'PM']}
                chosen={value && (isAfternoon(chosen.hour) ? 'PM' : 'AM')}
                start={isAfternoon(opening.hour) ? 'PM' : 'AM'}
                onChoose={(half) =>
                  choose({ hour: (opening.hour % 12) + (half === 'PM' ? 12 : 0) })
                }
                format={String}
              />
            )}
          </div>
          <Button className="mt-2 w-full" onClick={close}>
            Done
          </Button>
        </div>
      )}
    </div>
  );
}
