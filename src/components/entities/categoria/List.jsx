'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Lists.module.css';

export function List() {
	const [records, setRecords] = useState([]);
	const [tipoNames, setTipoNames] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch('/api/categoria');
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				const rows = await response.json();
				const tipoResponse = await fetch('/api/tipo');
				if (!tipoResponse.ok)
					throw new Error(
						'Não foi possível carregar os relacionamentos.'
					);
				const tipos = await tipoResponse.json();
				if (active) {
					setRecords(rows);
					setTipoNames(
						Object.fromEntries(
							tipos.map((tipo) => [
								tipo.id,
								String(tipo.nome ?? tipo.id)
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
			const response = await fetch(`/api/categoria/${id}`, {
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
					<h1 className={commonStyles.pageTitle}>Categorias</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link
					className={commonStyles.primaryButton}
					href="/categoria/novo"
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
								<th>Importância (1 a 5)</th>
								<th>Tipo</th>
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									<td>{record.nome}</td>
									<td>{record.importancia ?? '—'}</td>
									<td>
										{tipoNames[Number(record.tipo_id)] ??
											record.tipo_id ??
											'—'}
									</td>
									<td className={styles.actions}>
										<Link
											href={`/categoria/${record.id}/editar`}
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
