import { notFound } from "next/navigation";

/**
 * Unknown URLs render [lang]/not-found.tsx (localized). A page type added
 * with `aces page add` gets its own route next to this one.
 */
export default function CatchAll() {
  notFound();
}
