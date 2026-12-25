"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import {
  playClickSound,
  playFileSound,
  playHoverSound,
  playLaunchSound,
  playSelectSound,
  stopFileSounds,
  type FileSound,
} from "@/lib/sound";

interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  playClick: () => void;
  playHover: () => void;
  playSelect: () => void;
  playLaunch: () => void;
  playFile: (name: FileSound) => () => void;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: true,
  toggle: () => {},
  playClick: () => {},
  playHover: () => {},
  playSelect: () => {},
  playLaunch: () => {},
  playFile: () => () => {},
});

const STORAGE_KEY = "bb_sound_enabled";
const SOUND_EVENT = "bb-sound-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SOUND_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SOUND_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return true;
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const toggle = () => {
    const next = !enabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors in restricted contexts
    }
    window.dispatchEvent(new Event(SOUND_EVENT));
    if (next) {
      playClickSound();
    } else {
      stopFileSounds();
    }
  };

  const value: SoundContextValue = {
    enabled,
    toggle,
    playClick: () => {
      if (enabled) playClickSound();
    },
    playHover: () => {
      if (enabled) playHoverSound();
    },
    playSelect: () => {
      if (enabled) playSelectSound();
    },
    playLaunch: () => {
      if (enabled) playLaunchSound();
    },
    playFile: (name) => (enabled ? playFileSound(name) : () => {}),
  };

  return (
    <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  return useContext(SoundContext);
}
