import Link from 'next/link';
import styles from './FinanceNav.module.css';

function NavIcon({ name }) {
	const icons = {
		sources: (
			<>
				<circle cx="12" cy="12" r="3" />
				<path d="M4 12a8 8 0 0 1 14.6-4.5M20 12a8 8 0 0 1-14.6 4.5" />
				<path d="m18.5 3.5.1 4.1-4.1-.1M5.5 20.5l-.1-4.1 4.1.1" />
			</>
		),
		income: (
			<>
				<rect x="3" y="6" width="18" height="12" rx="2" />
				<path d="M16 12h5M7 10h4M7 14h2" />
			</>
		),
		planned: (
			<>
				<rect x="4" y="5" width="16" height="15" rx="2" />
				<path d="M8 3v4M16 3v4M4 10h16M8 14h3M13 14h3M8 17h3" />
			</>
		),
		expense: (
			<>
				<path d="M4 7h16l-1.5 12h-13L4 7Z" />
				<path d="M8 7V5a4 4 0 0 1 8 0v2M9 12h6" />
			</>
		),
		payment: (
			<>
				<rect x="3" y="6" width="18" height="13" rx="2" />
				<path d="M3 10h18M7 15h3" />
			</>
		),
		category: (
			<>
				<rect x="3" y="3" width="7" height="7" rx="1" />
				<rect x="14" y="3" width="7" height="7" rx="1" />
				<rect x="3" y="14" width="7" height="7" rx="1" />
				<rect x="14" y="14" width="7" height="7" rx="1" />
			</>
		),
		type: (
			<>
				<circle cx="12" cy="12" r="8" />
				<path d="M12 8v8M8 12h8" />
			</>
		)
	};

	return (
		<svg
			className={styles.icon}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{icons[name]}
		</svg>
	);
}

export function FinanceNav() {
	return (
		<aside className={styles.sidebar}>
			<Link href="/" className={styles.brand}>
				financyou
			</Link>
			<nav className={styles.nav}>
				<section className={styles.group}>
					<p className={styles.caption}>ATIVOS</p>
					<Link className={styles.link} href="/fonte-renda">
						<NavIcon name="sources" />
						<span>Fontes de renda</span>
					</Link>
					<Link className={styles.link} href="/renda">
						<NavIcon name="income" />
						<span>Renda</span>
					</Link>
				</section>

				<section className={styles.group}>
					<p className={styles.caption}>PASSIVOS</p>
					<Link className={styles.link} href="/gasto-previsto">
						<NavIcon name="planned" />
						<span>Gasto previsto</span>
					</Link>
					<Link className={styles.link} href="/gasto">
						<NavIcon name="expense" />
						<span>Gasto</span>
					</Link>
				</section>

				<section className={styles.group}>
					<p className={styles.caption}>CONTEXTO GERAL</p>
					<Link className={styles.link} href="/forma-pagamento">
						<NavIcon name="payment" />
						<span>Formas de pagamento</span>
					</Link>
					<Link className={styles.link} href="/categoria">
						<NavIcon name="category" />
						<span>Categorias</span>
					</Link>
				</section>

				<section className={styles.typeGroup}>
					<p className={styles.caption}>CONFIG GERAL</p>
					<Link
						className={styles.iconLink}
						href="/tipo"
						aria-label="Tipos"
						title="Tipos"
					>
						<NavIcon name="type" />
					</Link>
				</section>
			</nav>
		</aside>
	);
}
