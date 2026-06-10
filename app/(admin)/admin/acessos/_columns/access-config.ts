export const ACCESS_AREAS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "usuarios", label: "Usuários" },
  { key: "liberar-robos", label: "Liberar Robôs" },
  { key: "performance-fee", label: "Performance Fee" },
  { key: "extrato", label: "Extrato Global" },
  { key: "parametros", label: "Parâmetros" },
  { key: "acessos", label: "Acessos" },
] as const;

export const AREA_KEYS: string[] = ACCESS_AREAS.map((a) => a.key);

export const PROFILE_PRESETS: Record<string, string[]> = {
  SUPER_ADMIN: AREA_KEYS,
  FINANCEIRO: ["dashboard", "performance-fee", "extrato"],
};

export const PROFILE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  FINANCEIRO: "Financeiro",
};
