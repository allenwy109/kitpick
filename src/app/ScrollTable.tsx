"use client";
import { useEffect, useRef, useState } from "react";

export default function ScrollTable({
  children,
  card,
}: {
  children: React.ReactElement;
  card?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState("fits");

  useEffect(() => {
    const el = ref.current!;
    function update() {
      const overflow = el.scrollWidth - el.clientWidth;
      setState(
        overflow <= 0 ? "fits" : el.scrollLeft >= overflow - 1 ? "end" : "more",
      );
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    el.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="table-wrap" data-scroll={state}>
      <div className="scroll-hint">Swipe horizontally to view all columns</div>
      <div className={card ? "scroll card" : "scroll"} ref={ref} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
