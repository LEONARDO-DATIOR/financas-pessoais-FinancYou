import Link from "next/link";
import { entityDefinitions } from "@/domain/entities/definitions";
import styles from "./FinanceNav.module.css";

export function FinanceNav() {
  return (
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.brand}>financyou</Link>
      <p className={styles.caption}>CONTROLE FINANCEIRO</p>
      <nav className={styles.nav}>
        {Object.values(entityDefinitions).map((entity) => (
          <Link className={styles.link} href={`/${entity.key}`} key={entity.key}>
            {entity.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
