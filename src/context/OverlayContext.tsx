import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

export interface OverlayContextValue {
  activeProjectId: string | null;
  isProjectModalOpen: boolean;
  isPianoOpen: boolean;
  isAnyOverlayOpen: boolean;
  openProjectModal: (projectId: string) => void;
  closeProjectModal: () => void;
  openPiano: () => void;
  closePiano: () => void;
  closeAllOverlays: () => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

export interface OverlayProviderProps {
  children: ReactNode;
}

/**
 * Centralized overlay state for the project detail modal and interactive piano.
 * Ensures only one primary overlay is active at a time and locks background scroll.
 */
export function OverlayProvider({ children }: OverlayProviderProps) {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isPianoOpen, setIsPianoOpen] = useState<boolean>(false);

  const isProjectModalOpen = activeProjectId !== null;
  const isAnyOverlayOpen = isProjectModalOpen || isPianoOpen;

  useBodyScrollLock(isAnyOverlayOpen);

  const openProjectModal = useCallback((projectId: string) => {
    setIsPianoOpen(false);
    setActiveProjectId(projectId);
  }, []);

  const closeProjectModal = useCallback(() => {
    setActiveProjectId(null);
  }, []);

  const openPiano = useCallback(() => {
    setActiveProjectId(null);
    setIsPianoOpen(true);
  }, []);

  const closePiano = useCallback(() => {
    setIsPianoOpen(false);
  }, []);

  const closeAllOverlays = useCallback(() => {
    setActiveProjectId(null);
    setIsPianoOpen(false);
  }, []);

  const value = useMemo<OverlayContextValue>(
    () => ({
      activeProjectId,
      isProjectModalOpen,
      isPianoOpen,
      isAnyOverlayOpen,
      openProjectModal,
      closeProjectModal,
      openPiano,
      closePiano,
      closeAllOverlays,
    }),
    [
      activeProjectId,
      isProjectModalOpen,
      isPianoOpen,
      isAnyOverlayOpen,
      openProjectModal,
      closeProjectModal,
      openPiano,
      closePiano,
      closeAllOverlays,
    ],
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
}

export function useOverlay(): OverlayContextValue {
  const context = useContext(OverlayContext);
  if (!context) {
    throw new Error('useOverlay must be used within an OverlayProvider.');
  }
  return context;
}
