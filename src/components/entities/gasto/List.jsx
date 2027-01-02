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
	const [names, setNames] = useState({
		previstos: {},
		formas: {},
		categorias: {},
		rendas: {}
	});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch('/api/gasto');
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				const rows = await response.json();
				const relationResponses = await Promise.all([
					fetch('/api/forma-pagamento'),
					fetch('/api/categoria'),
					fetch('/api/gasto-previsto'),
					fetch('/api/renda')
				]);
				if (relationResponses.some((item) => !item.ok))
					throw new Error(
						'Não foi possível carregar os relacionamentos.'
					);
				const [formas, categorias, previstos, rendas] =
					await Promise.all(
						relationResponses.map((item) => item.json())
					);
				if (active) {
					setRecords(rows);
					setNames({
						previstos: Object.fromEntries(
							previstos.map((item) => [
								item.id,
								String(item.nome ?? item.id)
							])
						),
						formas: Object.fromEntries(
							formas.map((item) => [
								item.id,
								String(item.nome ?? item.id)
							])
						),
						categorias: Object.fromEntries(
							categorias.map((item) => [
								item.id,
								String(item.nome ?? item.id)
							])
						),
						rendas: Object.fromEntries(
							rendas.map((item) => [
								item.id,
								String(item.nome ?? item.id)
							])
						)
					});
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
			const response = await fetch(`/api/gasto/${id}`, {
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
					<h1 className={commonStyles.pageTitle}>Gastos</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link className={commonStyles.primaryButton} href="/gasto/novo">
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
								<th>Motivo</th>
								<th>Data</th>
								<th>Previsto</th>
								<th>Gasto previsto</th>
								<th>Forma de pagamento</th>
								<th>Categoria</th>
								<th>Valor</th>
								<th>Renda</th>
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									<td>{record.nome}</td>
									<td>{showValue(record.motivo)}</td>
									<td>{showDate(record.data)}</td>
									<td>{record.previsto ? 'Sim' : 'Não'}</td>
									<td>
										{names.previstos[
											Number(record.gasto_previsto_id)
										] ??
											showValue(record.gasto_previsto_id)}
									</td>
									<td>
										{names.formas[
											Number(record.forma_pagamento_id)
										] ??
											showValue(
												record.forma_pagamento_id
											)}
									</td>
									<td>
										{names.categorias[
											Number(record.categoria_id)
										] ?? showValue(record.categoria_id)}
									</td>
									<td>{showCurrency(record.valor)}</td>
									<td>
										{names.rendas[
											Number(record.renda_id)
										] ?? showValue(record.renda_id)}
									</td>
									<td className={styles.actions}>
										<Link
											href={`/gasto/${record.id}/editar`}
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
