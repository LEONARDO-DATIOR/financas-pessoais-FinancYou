import { FinanceNav } from "@/presentation/components/FinanceNav/FinanceNav";
import styles from "./FinanceLayout.module.css";

export function FinanceLayout({ children }) {
  return (
    <div className={styles.layout}>
      <FinanceNav />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
