'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { entityDefinitions } from '@/domain/entities/definitions';
import styles from './EntityList.module.css';
import commonStyles from '../shared/FinanceCommon.module.css';

function formatValue(value, field) {
	if (value === null || value === undefined || value === '') return '—';
	if (field.kind === 'boolean') return value ? 'Sim' : 'Não';
	if (field.kind === 'date' && typeof value === 'string') {
		return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(
			'pt-BR'
		);
	}
	if (field.kind === 'number') {
		return new Intl.NumberFormat('pt-BR', {
			style: 'currency',
			currency: 'BRL'
		}).format(Number(value));
	}
	return String(value);
}

export function EntityList({ entity }) {
	const definition = entityDefinitions[entity];
	const [records, setRecords] = useState([]);
	const [relationNames, setRelationNames] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch(`/api/${entity}`);
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				const rows = await response.json();
				const relations = Array.from(
					new Set(
						definition.fields.flatMap((field) =>
							field.relation ? [field.relation] : []
						)
					)
				);
				const names = await Promise.all(
					relations.map(async (relation) => {
						const relationResponse = await fetch(
							`/api/${relation}`
						);
						if (!relationResponse.ok)
							throw new Error(
								'Não foi possível carregar os relacionamentos.'
							);
						const relationRows = await relationResponse.json();
						return [
							relation,
							Object.fromEntries(
								relationRows.map((row) => [
									row.id,
									String(row.nome ?? row.id)
								])
							)
						];
					})
				);
				if (active) {
					setRecords(rows);
					setRelationNames(Object.fromEntries(names));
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
	}, [entity, definition.fields]);

	async function remove(id) {
		if (!window.confirm('Deseja excluir este registro?')) return;
		setError('');
		try {
			const response = await fetch(`/api/${entity}/${id}`, {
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
					<h1 className={commonStyles.pageTitle}>
						{definition.label}
					</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link
					className={commonStyles.primaryButton}
					href={`/${entity}/novo`}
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
								{definition.fields.map((field) => (
									<th key={field.name}>{field.label}</th>
								))}
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									{definition.fields.map((field) => {
										const value = record[field.name];
										const relation = field.relation;
										const shown =
											relation && value !== null
												? (relationNames[relation]?.[
														Number(value)
													] ??
													formatValue(value, field))
												: formatValue(value, field);
										return (
											<td key={field.name}>{shown}</td>
										);
									})}
									<td className={styles.actions}>
										<Link
											href={`/${entity}/${record.id}/editar`}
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
