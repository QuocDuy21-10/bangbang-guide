/** The 17 ladder sections as the game names them (client ui/ladder_hall.gd SECTION_NAMES). */
const SECTION_NAMES = [
  "Đồng I", "Đồng II", "Đồng III",
  "Bạc I", "Bạc II", "Bạc III",
  "Vàng I", "Vàng II", "Vàng III",
  "Bạch Kim I", "Bạch Kim II", "Bạch Kim III",
  "Kim Cương I", "Kim Cương II", "Kim Cương III", "Kim Cương IV",
  "Chỉ Huy",
];

/** Medal art of sections 1–12, three sections each. */
const LOW_MEDALS = ["bronze", "silver", "gold", "platinum"];

export interface Medal {
  name: string;
  image: string;
}

/** Null for a player without a rank this season (section 0) and for anonymous reviews. */
export function medalOf(section: number | null): Medal | null {
  const name = section ? SECTION_NAMES[section - 1] : undefined;
  if (!section || !name) return null;
  const art =
    section >= 17
      ? "commander"
      : section >= 13
        ? "diamond"
        : LOW_MEDALS[Math.floor((section - 1) / 3)];
  return { name, image: `/images/ranks/${art}.png` };
}
