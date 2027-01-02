'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Lists.module.css';

function showValue(value) {
	return value === null || value === undefined || value === ''
		? '—'
		: String(value);
}

function showCurrency(value) {
	if (value === null || value === undefined || value === '') return '—';
	return new Intl.NumberFormat('pt-BR', {
		style: 'currency',
		currency: 'BRL'
	}).format(Number(value));
}

export function List() {
	const [records, setRecords] = useState([]);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		fetch('/api/fonte-renda')
			.then(async (response) => {
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				return response.json();
			})
			.then((rows) => {
				if (active) setRecords(rows);
			})
			.catch((reason) => {
				if (active)
					setError(
						reason instanceof Error
							? reason.message
							: 'Ocorreu um erro ao carregar.'
					);
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, []);

	async function remove(id) {
		if (!window.confirm('Deseja excluir este registro?')) return;
		setError('');
		try {
			const response = await fetch(`/api/fonte-renda/${id}`, {
				method: 'DELETE'
			});
			if (!response.ok) {
				const result = await response.json();
				throw new Error(
					result.error ?? 'Não foi possível excluir o registro.'
				);
			}
			setRecords((current) =>
				current.filter((record) => record.id !== id)
			);
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao excluir.'
			);
		}
	}

	return (
		<section>
			<header className={styles.heading}>
				<div>
					<p className={commonStyles.eyebrow}>CADASTROS</p>
					<h1 className={commonStyles.pageTitle}>Fontes de renda</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link
					className={commonStyles.primaryButton}
					href="/fonte-renda/novo"
				>
					Novo cadastro
				</Link>
			</header>
			{error && (
				<p className={commonStyles.error} role="alert">
					{error}
				</p>
			)}
			<div className={styles.tableWrap}>
				{loading ? (
					<p className={commonStyles.message}>Carregando...</p>
				) : records.length === 0 ? (
					<p className={commonStyles.message}>
						Nenhum registro cadastrado.
					</p>
				) : (
					<table className={styles.table}>
						<thead>
							<tr>
								<th>Nome</th>
								<th>Tempo</th>
								<th>Valor médio</th>
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									<td>{record.nome}</td>
									<td>{showValue(record.tempo)}</td>
									<td>{showCurrency(record.valor_medio)}</td>
									<td className={styles.actions}>
										<Link
											href={`/fonte-renda/${record.id}/editar`}
										>
											Editar
										</Link>
										<button
											className={styles.textButton}
											onClick={() =>
												void remove(record.id)
											}
											type="button"
										>
											Excluir
										</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</section>
	);
}
