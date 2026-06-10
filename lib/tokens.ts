const TIER_PREFIX: Record<string, string> = {
  BASIC: "BSC",
  PRO: "PRO",
  ELITE: "ELT",
  QUANT: "QNT",
  NEXUS: "NXS",
};

export function generateRobotToken(tier: string): string {
  const prefix = TIER_PREFIX[tier] ?? "TKN";
  const suffix = Math.random().toString(16).slice(2, 8).toUpperCase();
  return `TKN-${prefix}-${suffix}`;
}
