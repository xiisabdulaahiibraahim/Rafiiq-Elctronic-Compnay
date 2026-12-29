import { useEffect, useId } from 'react';
import { useBlocker } from 'react-router-dom';

// Every open form with changes; a page can have a form and a pop-up form at the same time.
const unsaved = new Set();

export const hasUnsavedChanges = () => unsaved.size > 0;
export const discardUnsavedChanges = () => unsaved.clear();

/** Marks the open form as changed and warns when the tab is closed or reloaded. */
export function useUnsavedChanges(dirty) {
  const id = useId();
  useEffect(() => {
    if (!dirty) return undefined;
    unsaved.add(id);
    const warn = (e) => {
      if (hasUnsavedChanges()) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      unsaved.delete(id);
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty, id]);
}

/** Holds back links inside the dashboard until the person decides. */
export const useUnsavedBlocker = () =>
  useBlocker(
    ({ currentLocation, nextLocation }) => hasUnsavedChanges() && currentLocation.pathname !== nextLocation.pathname
  );
