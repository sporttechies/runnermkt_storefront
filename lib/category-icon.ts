import { Bike, Dumbbell, Footprints, Shirt, Tag, Trophy, Waves, Watch, type LucideIcon } from "lucide-react";

export function categoryIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (/run|shoe|sneaker|foot|trail/.test(n)) return Footprints;
  if (/cycl|bike|bicycle/.test(n)) return Bike;
  if (/gym|fitness|weight|train/.test(n)) return Dumbbell;
  if (/swim|water/.test(n)) return Waves;
  if (/watch|access|gadget/.test(n)) return Watch;
  if (/team|football|soccer|ball|sport/.test(n)) return Trophy;
  if (/cloth|apparel|wear|shirt|jersey|kit/.test(n)) return Shirt;
  return Tag;
}

