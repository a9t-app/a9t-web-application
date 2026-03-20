import { useEffect, type RefObject } from "react";

type OutsideClickEvent = MouseEvent | TouchEvent;

export const useOutsideClick = (
  ref: RefObject<HTMLDivElement | null>,
  callback: (event: OutsideClickEvent) => void
) => {
  useEffect(() => {
    // Close when the click/touch happens outside the referenced element.
    const handleMouseDown = (event: MouseEvent) => {
      const targetNode = event.target as Node | null;
      if (!ref.current || !targetNode || ref.current.contains(targetNode)) {
        return;
      }
      callback(event);
    };

    const handleTouchStart = (event: TouchEvent) => {
      const targetNode = event.target as Node | null;
      if (!ref.current || !targetNode || ref.current.contains(targetNode)) {
        return;
      }
      callback(event);
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("touchstart", handleTouchStart);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("touchstart", handleTouchStart);
    };
  }, [ref, callback]);
};
