"use client";

import { useEffect, useSyncExternalStore } from "react";

function subscribeToFullscreen(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

function subscribeToNothing() {
  return () => {};
}

function isFullscreenActive() {
  return Boolean(document.fullscreenElement);
}

function isFullscreenSupported() {
  return Boolean(document.fullscreenEnabled);
}

function isServerSide() {
  return false;
}

function exitFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

export function useFullscreen() {
  const isFullscreen = useSyncExternalStore(
    subscribeToFullscreen,
    isFullscreenActive,
    isServerSide,
  );
  const isSupported = useSyncExternalStore(
    subscribeToNothing,
    isFullscreenSupported,
    isServerSide,
  );

  useEffect(() => exitFullscreen, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      exitFullscreen();
      return;
    }

    document.documentElement.requestFullscreen().catch(() => {});
  };

  return { isFullscreen, isSupported, toggleFullscreen };
}
