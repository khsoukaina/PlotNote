// src/hooks/useDraggable.js
import { useState, useEffect, useRef, useCallback } from "react";

export function useDraggable(initialPos = { x: 20, y: 20 }) {
  const [pos, setPos] = useState(initialPos);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const onMouseDown = useCallback((e) => {
    dragging.current = true;
    offset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    e.preventDefault();
  }, [pos]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!dragging.current) return;
      const newX = Math.max(0, Math.min(window.innerWidth - 60, e.clientX - offset.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - offset.current.y));
      setPos({ x: newX, y: newY });
    };
    const onMouseUp = () => { dragging.current = false; };

    // Support tactile
    const onTouchMove = (e) => {
      if (!dragging.current) return;
      const touch = e.touches[0];
      const newX = Math.max(0, Math.min(window.innerWidth - 60, touch.clientX - offset.current.x));
      const newY = Math.max(0, Math.min(window.innerHeight - 60, touch.clientY - offset.current.y));
      setPos({ x: newX, y: newY });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onMouseUp);
    };
  }, []);

  const onTouchStart = useCallback((e) => {
    dragging.current = true;
    const touch = e.touches[0];
    offset.current = {
      x: touch.clientX - pos.x,
      y: touch.clientY - pos.y,
    };
  }, [pos]);

  return { pos, onMouseDown, onTouchStart };
}


export function useResizable(initialSize = { w: 380, h: 520 }) {
  const [size, setSize] = useState(initialSize);
  const resizing = useRef(false);
  const startData = useRef({});

  const onResizeMouseDown = useCallback((e) => {
    resizing.current = true;
    startData.current = {
      x: e.clientX,
      y: e.clientY,
      w: size.w,
      h: size.h,
    };
    e.preventDefault();
    e.stopPropagation();
  }, [size]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!resizing.current) return;
      const dx = e.clientX - startData.current.x;
      const dy = e.clientY - startData.current.y;
      setSize({
        w: Math.max(300, Math.min(700, startData.current.w + dx)),
        h: Math.max(350, Math.min(800, startData.current.h + dy)),
      });
    };
    const onMouseUp = () => { resizing.current = false; };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  return { size, onResizeMouseDown };
}