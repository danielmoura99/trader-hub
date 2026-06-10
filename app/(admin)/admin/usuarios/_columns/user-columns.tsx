export type AdminUser = {
  id: string;
  name: string;
  email: string;
  level: number;
  robotCount: number;
  btgAccount: string | null;
  btgBalance: number;
  isActive: boolean;
  role: string;
};

export function maskBtgAccount(account: string | null): string {
  if (!account) return "—";
  const digits = account.replace(/\D/g, "");
  if (digits.length < 4) return `••••${account}`;
  return `••••${digits.slice(-4)}`;
}
