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
	const [formaNames, setFormaNames] = useState({});
	const [tipoNames, setTipoNames] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch('/api/gasto-previsto');
				if (!response.ok)
					throw new Error('Não foi possível carregar os registros.');
				const rows = await response.json();
				const [formasResponse, tiposResponse] = await Promise.all([
					fetch('/api/forma-pagamento'),
					fetch('/api/tipo')
				]);
				if (!formasResponse.ok || !tiposResponse.ok)
					throw new Error(
						'Não foi possível carregar os relacionamentos.'
					);
				const [formas, tipos] = await Promise.all([
					formasResponse.json(),
					tiposResponse.json()
				]);
				if (active) {
					setRecords(rows);
					setFormaNames(
						Object.fromEntries(
							formas.map((forma) => [
								forma.id,
								String(forma.nome ?? forma.id)
							])
						)
					);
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
			const response = await fetch(`/api/gasto-previsto/${id}`, {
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
					<h1 className={commonStyles.pageTitle}>Gastos previstos</h1>
					<p className={commonStyles.subtitle}>
						Gerencie seus registros financeiros.
					</p>
				</div>
				<Link
					className={commonStyles.primaryButton}
					href="/gasto-previsto/novo"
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
								<th>Motivo</th>
								<th>Valor total</th>
								<th>Valor pendente</th>
								<th>Mensal</th>
								<th>Valor fixo</th>
								<th>Parcelas totais</th>
								<th>Parcelas pendentes</th>
								<th>Valor da parcela</th>
								<th>Dia da cobrança no mês</th>
								<th>Forma de pagamento</th>
								<th>Tipo</th>
								<th>Finalizado</th>
								<th aria-label="Ações" />
							</tr>
						</thead>
						<tbody>
							{records.map((record) => (
								<tr key={record.id}>
									<td>{record.nome}</td>
									<td>{showValue(record.motivo)}</td>
									<td>{showCurrency(record.valor_total)}</td>
									<td>
										{showCurrency(record.valor_pendente)}
									</td>
									<td>{record.mensal ? 'Sim' : 'Não'}</td>
									<td>{record.valor_fixo ? 'Sim' : 'Não'}</td>
									<td>{showValue(record.parcelas_totais)}</td>
									<td>
										{showValue(record.parcelas_pendentes)}
									</td>
									<td>
										{showCurrency(record.valor_parcela)}
									</td>
									<td>
										{showValue(record.dia_cobranca_mes)}
									</td>
									<td>
										{formaNames[
											Number(record.forma_pagamento_id)
										] ??
											showValue(
												record.forma_pagamento_id
											)}
									</td>
									<td>
										{tipoNames[Number(record.tipo_id)] ??
											showValue(record.tipo_id)}
									</td>
									<td>{record.finalizado ? 'Sim' : 'Não'}</td>
									<td className={styles.actions}>
										<Link
											href={`/gasto-previsto/${record.id}/editar`}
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
