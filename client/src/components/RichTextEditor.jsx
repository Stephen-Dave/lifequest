import {
  Bold,
  List,
  ListOrdered,
  RemoveFormatting,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
} from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { readBlocks, writeBlocks } from '../lib/richText.js';

// `execCommand` is old, but every browser supports it, and it keeps undo working. It covers all
// that is needed here without adding an editor library.
const tools = [
  { command: 'bold', label: 'Bold', icon: Bold },
  { command: 'removeFormat', label: 'Normal text', icon: RemoveFormatting, isAction: true },
  { command: 'insertUnorderedList', label: 'Bullet points', icon: List },
  { command: 'insertOrderedList', label: 'Numbered points', icon: ListOrdered },
  { command: 'justifyLeft', label: 'Align left', icon: TextAlignStart },
  { command: 'justifyCenter', label: 'Align centre', icon: TextAlignCenter },
  { command: 'justifyRight', label: 'Align right', icon: TextAlignEnd },
  { command: 'justifyFull', label: 'Justify', icon: TextAlignJustify },
];

/**
 * A text box with simple formatting. `initial` fills it once, and `onChange` receives the blocks
 * after each edit. The toolbar shows while `showTools` is true.
 */
export function RichTextEditor({
  label,
  placeholder,
  initial,
  onChange,
  onFocus,
  showTools,
  autoFocus,
  error,
}) {
  const id = useId();
  const box = useRef(null);
  const selection = useRef(null);
  const [isEmpty, setIsEmpty] = useState(initial.length === 0);
  const [isFocused, setIsFocused] = useState(false);
  const [active, setActive] = useState([]);

  // The browser owns what is inside the box, so it is filled once and never re-rendered.
  const start = useRef({ initial, autoFocus });
  useLayoutEffect(() => {
    writeBlocks(box.current, start.current.initial);
    if (start.current.autoFocus) {
      box.current.focus();
      window.getSelection().selectAllChildren(box.current);
      window.getSelection().collapseToEnd();
    }
  }, []);

  useEffect(() => {
    function handleSelection() {
      const current = window.getSelection();
      if (!current.rangeCount || !box.current?.contains(current.anchorNode)) return;
      selection.current = current.getRangeAt(0).cloneRange();
      setActive(
        tools
          .filter(({ command, isAction }) => !isAction && document.queryCommandState(command))
          .map(({ command }) => command),
      );
    }
    document.addEventListener('selectionchange', handleSelection);
    return () => document.removeEventListener('selectionchange', handleSelection);
  }, []);

  function handleInput() {
    setIsEmpty(box.current.textContent === '' && !box.current.querySelector('li'));
    onChange(readBlocks(box.current));
  }

  function run(command) {
    // A toolbar button reached by keyboard takes the focus, so the selection is put back first.
    if (document.activeElement !== box.current) {
      box.current.focus();
      if (selection.current) {
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(selection.current);
      }
    }
    document.execCommand('styleWithCSS', false, false);
    document.execCommand(command);
    handleInput();
  }

  function handlePaste(event) {
    // Pasted text takes on the formatting here instead of bringing its own.
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  }

  return (
    <div>
      <div
        className={`rounded-control border bg-surface ${error ? 'border-danger' : 'border-control-line'} has-[[role=textbox]:focus-visible]:outline-2 has-[[role=textbox]:focus-visible]:outline-offset-2 has-[[role=textbox]:focus-visible]:outline-primary`}
      >
        {showTools && (
          <div
            role="toolbar"
            aria-label="Formatting"
            className="flex flex-wrap gap-0.5 border-b border-line p-1"
          >
            {tools.map(({ command, label: name, icon: Icon, isAction }) => (
              <button
                key={command}
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={isAction ? undefined : active.includes(command)}
                // Keeps the cursor in the text.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(command)}
                className="grid size-10 place-items-center rounded-control hover:bg-raised aria-pressed:bg-raised aria-pressed:text-primary"
              >
                <Icon aria-hidden className="size-4" />
              </button>
            ))}
          </div>
        )}
        <div className="relative">
          {isEmpty && !isFocused && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-3 top-3 truncate text-muted"
            >
              {placeholder}
            </span>
          )}
          <div
            ref={box}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            aria-placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? id : undefined}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            onPaste={handlePaste}
            onDrop={(event) => event.preventDefault()}
            onFocus={() => {
              setIsFocused(true);
              onFocus?.();
            }}
            onBlur={() => setIsFocused(false)}
            className={`rich-text cursor-text p-3 outline-none ${showTools ? 'min-h-36' : 'min-h-12'}`}
          />
        </div>
      </div>
      {error && (
        <p id={id} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
