import { RegisterForm } from "./_components/register-form";

export const metadata = { title: "Criar conta" };

type Props = { searchParams: Promise<{ ref?: string }> };

export default async function CadastroPage({ searchParams }: Props) {
  const { ref } = await searchParams;
  return <RegisterForm referralCode={ref} />;
}
