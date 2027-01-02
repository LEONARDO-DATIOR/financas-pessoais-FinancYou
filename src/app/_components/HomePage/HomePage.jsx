import Link from 'next/link';
import styles from './HomePage.module.css';
import commonStyles from '@/components/shared/FinanceCommon.module.css';

const homeEntities = [
	{
		key: 'fonte-renda',
		label: 'Fontes de renda',
		description: 'Organize suas origens de renda.'
	},
	{
		key: 'renda',
		label: 'Renda',
		description: 'Acompanhe seus recebimentos.',
		featured: true
	},
	{
		key: 'gasto-previsto',
		label: 'Gasto previsto',
		description: 'Planeje despesas futuras.'
	},
	{
		key: 'gasto',
		label: 'Gasto',
		description: 'Controle suas despesas realizadas.',
		featured: true
	}
];

export default function HomePage() {
	return (
		<section>
			<p className={commonStyles.eyebrow}>VISÃO GERAL</p>
			<h1 className={commonStyles.pageTitle}>
				Seu dinheiro, sob controle.
			</h1>
			<p className={commonStyles.subtitle}>
				Escolha uma área para organizar seus registros financeiros.
			</p>
			<div className={styles.grid}>
				{homeEntities.map((entity) => (
					<Link
						className={`${styles.card} ${entity.featured ? styles.featured : ''}`}
						href={`/${entity.key}`}
						key={entity.key}
					>
						<span className={styles.cardTop}>
							<span
								className={styles.cardDot}
								aria-hidden="true"
							/>
							<span
								className={styles.cardArrow}
								aria-hidden="true"
							>
								→
							</span>
						</span>
						<div>
							<strong>{entity.label}</strong>
							<span className={styles.description}>
								{entity.description}
							</span>
						</div>
					</Link>
				))}
			</div>
		</section>
	);
}
