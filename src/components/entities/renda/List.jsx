'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Lists.module.css';

function showDate(value) {
	if (value === null || value === undefined || value === '') return '—';
	return new Date(
		`${String(value).slice(0, 10)}T12:00:00`
	).toLocaleDateString('pt-BR');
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
	const [fonteNames, setFonteNames] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch('/api/renda');
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				const rows = await response.json();
				const fontesResponse = await fetch('/api/fonte-renda');
				if (!fontesResponse.ok)
					throw new Error(
						'Não foi possível carregar os relacionamentos.'
					);
				const fontes = await fontesResponse.json();
				if (active) {
					setRecords(rows);
					setFonteNames(
						Object.fromEntries(
							fontes.map((fonte) => [
								fonte.id,
								String(fonte.nome ?? fonte.id)
							])
						)
					);
				}
			} catch (reason) {
				if (active)
					setError(
						reason instanceof Error
							? reason.message
							: 'Ocorreu um erro ao carregar.'
					);
			} finally {
				if (active) setLoading(false);
			}
		}
		void load();
		return () => {
			active = false;
		};
	}, []);

	async function remove(id) {
		if (!window.confirm('Deseja excluir este registro?')) return;
		setError('');
		try {
			const response = await fetch(`/api/renda/${id}`, {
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
					<h1 className={commonStyles.pageTitle}>Rendas</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link className={commonStyles.primaryButton} href="/renda/novo">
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
								<th>Data</th>
								<th>Valor recebido</th>
								<th>Valor restante</th>
								<th>Fonte de renda</th>
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									<td>{record.nome}</td>
									<td>{showDate(record.data)}</td>
									<td>
										{showCurrency(record.valor_recebido)}
									</td>
									<td>
										{showCurrency(record.valor_restante)}
									</td>
									<td>
										{fonteNames[
											Number(record.fonte_renda_id)
										] ??
											record.fonte_renda_id ??
											'—'}
									</td>
									<td className={styles.actions}>
										<Link
											href={`/renda/${record.id}/editar`}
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
