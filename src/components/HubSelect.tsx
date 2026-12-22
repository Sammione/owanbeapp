"use client";
import { AREAS } from "@/lib/constants";

/** Choosing a hub updates the listings straight away, without a trip to the Search button. */
export function HubSelect({ area }: { area: string }) {
  return (
    <select name="area" defaultValue={area} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {AREAS.map((a) => (
        <option key={a} value={a}>
          Hub: {a}
        </option>
      ))}
    </select>
  );
}
