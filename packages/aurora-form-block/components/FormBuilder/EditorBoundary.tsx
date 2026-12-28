import type { ReactNode, SyntheticEvent } from 'react';

const stop = (event: SyntheticEvent) => event.stopPropagation();

/** Stops what comes from a dialog or a menu, which render elsewhere. */
const stopFromPortals = (event: SyntheticEvent) => {
  if (!event.currentTarget.contains(event.target as Node)) {
    event.stopPropagation();
  }
};

/**
 * Keeps the events of the form builder away from the page editor around it.
 *
 * The editor takes keys, the clipboard and dragging for itself: Enter in a
 * field of the form would add a paragraph to the page. React passes the
 * events of a dialog to the block that opened it, too. A click on the form
 * still selects the block.
 */
export function EditorBoundary({
  children,
  onPress,
}: {
  children: ReactNode;
  /** Called when the editor presses anything in the form, a button too. */
  onPress?: () => void;
}) {
  return (
    <div
      role="presentation"
      onPointerDownCapture={(event) => {
        // The buttons keep their presses for themselves.
        if (event.currentTarget.contains(event.target as Node)) onPress?.();
      }}
      onKeyDown={stop}
      onKeyUp={stop}
      onBeforeInput={stop}
      onInput={stop}
      onPaste={stop}
      onCopy={stop}
      onCut={stop}
      onDragStart={stop}
      onDragEnter={stop}
      onDragOver={stop}
      onDragLeave={stop}
      onDragEnd={stop}
      onDrop={stop}
      onFocus={stopFromPortals}
      onBlur={stopFromPortals}
      onMouseDown={stopFromPortals}
      onPointerDown={stopFromPortals}
      onClick={stopFromPortals}
    >
      {children}
    </div>
  );
}
