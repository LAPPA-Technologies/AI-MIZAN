"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * Link that loads the whole next page as soon as the visitor points at it or
 * touches it, so the click itself feels instant. Loading on intent only keeps
 * mobile data and server work low.
 */
export default function HoverLink({ onMouseEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [wanted, setWanted] = useState(false);
  return (
    <Link
      {...props}
      prefetch={wanted ? true : null}
      onMouseEnter={(e) => { setWanted(true); onMouseEnter?.(e); }}
      onTouchStart={(e) => { setWanted(true); onTouchStart?.(e); }}
      onFocus={(e) => { setWanted(true); onFocus?.(e); }}
    />
  );
}
