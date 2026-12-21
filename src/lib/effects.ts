export interface CardEffects {
  snow: boolean;
  fireworks: boolean;
  confetti: boolean;
  petals: boolean;
  balloons: boolean;
}

export type OccasionType = "noel" | "tet" | "birthday" | "custom";

export const DEFAULT_EFFECTS_BY_OCCASION: Record<OccasionType, CardEffects> = {
  noel: { snow: true, fireworks: false, confetti: false, petals: false, balloons: false },
  tet: { snow: false, fireworks: true, confetti: false, petals: true, balloons: false },
  birthday: { snow: false, fireworks: false, confetti: true, petals: false, balloons: true },
  custom: { snow: false, fireworks: false, confetti: false, petals: false, balloons: false },
};

export const DEFAULT_COLORS_BY_OCCASION: Record<
  OccasionType,
  { primaryColor: string; secondaryColor: string; bgColor: string; label: string; emoji: string }
> = {
  noel: {
    primaryColor: "#c41e3a",
    secondaryColor: "#f5c542",
    bgColor: "#0a1f1c",
    label: "Giáng Sinh (Noel)",
    emoji: "🎄",
  },
  tet: {
    primaryColor: "#c8102e",
    secondaryColor: "#ffd166",
    bgColor: "#3b0a0a",
    label: "Tết Nguyên Đán",
    emoji: "🧧",
  },
  birthday: {
    primaryColor: "#db2777",
    secondaryColor: "#fbbf24",
    bgColor: "#1e1b4b",
    label: "Sinh nhật / Mẫu chung",
    emoji: "🎂",
  },
  custom: {
    primaryColor: "#0f766e",
    secondaryColor: "#f59e0b",
    bgColor: "#0f172a",
    label: "Mẫu HTML/ZIP ngoài",
    emoji: "✨",
  },
};

export function parseEffects(jsonStr: string | null | undefined, occasion: string): CardEffects {
  const fallback =
    DEFAULT_EFFECTS_BY_OCCASION[(occasion as OccasionType) || "noel"] ??
    DEFAULT_EFFECTS_BY_OCCASION.noel;
  if (!jsonStr) return { ...fallback };
  try {
    const parsed = JSON.parse(jsonStr) as Partial<CardEffects>;
    return {
      snow: Boolean(parsed.snow),
      fireworks: Boolean(parsed.fireworks),
      confetti: Boolean(parsed.confetti),
      petals: Boolean(parsed.petals),
      balloons: Boolean(parsed.balloons),
    };
  } catch {
    return { ...fallback };
  }
}
