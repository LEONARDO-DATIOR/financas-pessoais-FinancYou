import Link from 'next/link';
import { entityDefinitions } from '@/domain/entities/definitions';
import styles from './HomePage.module.css';
import commonStyles from '@/presentation/components/shared/FinanceCommon.module.css';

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
				{Object.values(entityDefinitions).map((entity) => (
					<Link
						className={styles.card}
						href={`/${entity.key}`}
						key={entity.key}
					>
						<strong>{entity.label}</strong>
						<span>
							Gerenciar registros{' '}
							<span aria-hidden="true">→</span>
						</span>
					</Link>
				))}
			</div>
		</section>
	);
}
