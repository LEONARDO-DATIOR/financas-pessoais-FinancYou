import "@/presentation/styles/globals.css";
import { FinanceLayout } from "@/presentation/components/FinanceLayout/FinanceLayout";

export const metadata = {
  title: "financyou | Controle financeiro",
  description: "Controle pessoal de rendas e gastos."
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body><FinanceLayout>{children}</FinanceLayout></body>
    </html>
  );
}
