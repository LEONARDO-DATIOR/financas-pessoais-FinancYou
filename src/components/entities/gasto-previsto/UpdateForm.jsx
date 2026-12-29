'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

export function UpdateForm({ id }) {
	const [values, setValues] = useState({
		nome: '',
		motivo: '',
		valor_total: '',
		mensal: '',
		valor_fixo: 'false',
		parcelas_totais: '1',
		valor_parcela: '',
		dia_cobranca_mes: '',
		forma_pagamento_id: '',
		tipo_id: '',
		finalizado: ''
	});
	const [formas, setFormas] = useState([]);
	const [tipos, setTipos] = useState([]);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		let active = true;
		fetch(`/api/gasto-previsto/${id}`)
			.then(async (response) => {
				if (!response.ok)
					throw new Error('Não foi possível carregar o registro.');
				return response.json();
			})
			.then((record) => {
				if (!active) return;
				setValues({
					nome: record.nome ?? '',
					motivo: record.motivo ?? '',
					valor_total: String(record.valor_total ?? ''),
					mensal: String(record.mensal),
					valor_fixo: record.mensal
						? String(record.valor_fixo)
						: 'false',
					parcelas_totais: String(record.parcelas_totais ?? 1),
					valor_parcela: String(record.valor_parcela ?? ''),
					dia_cobranca_mes: String(record.dia_cobranca_mes ?? ''),
					forma_pagamento_id: String(
						record.forma_pagamento_id ?? ''
					),
					tipo_id: String(record.tipo_id ?? ''),
					finalizado: String(record.finalizado)
				});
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
	}, [id]);

	useEffect(() => {
		let active = true;
		Promise.all([fetch('/api/forma-pagamento'), fetch('/api/tipo')])
			.then(async ([formasResponse, tiposResponse]) => {
				if (!formasResponse.ok || !tiposResponse.ok)
					throw new Error(
						'Não foi possível carregar as opções relacionadas.'
					);
				return Promise.all([
					formasResponse.json(),
					tiposResponse.json()
				]);
			})
			.then(([formaRows, tipoRows]) => {
				if (active) {
					setFormas(formaRows);
					setTipos(tipoRows);
				}
			})
			.catch((reason) => {
				if (active)
					setError(
						reason instanceof Error
							? reason.message
							: 'Ocorreu um erro ao carregar opções.'
					);
			});
		return () => {
			active = false;
		};
	}, []);

	function updateValue(name, value) {
		setValues((current) => ({ ...current, [name]: value }));
	}

	function installmentCount(current) {
		return current.mensal === 'true'
			? Math.max(1, Number(current.parcelas_totais) || 1)
			: 1;
	}

	function displayedTotal(current) {
		if (
			current.mensal === 'true' &&
			current.valor_fixo === 'true' &&
			current.valor_parcela !== ''
		) {
			return String(
				Number(current.valor_parcela) * installmentCount(current)
			);
		}
		return current.valor_total;
	}

	function displayedInstallment(current) {
		if (
			current.mensal === 'true' &&
			current.valor_fixo !== 'true' &&
			current.valor_total !== ''
		) {
			return String(
				Number(current.valor_total) / installmentCount(current)
			);
		}
		return current.valor_parcela;
	}

	function changeMonthly(value) {
		setValues((current) => {
			if (value !== 'false')
				return { ...current, mensal: value };
			const total =
				current.valor_fixo === 'true' &&
				current.valor_parcela !== ''
					? Number(current.valor_parcela) *
						installmentCount(current)
					: current.valor_total;
			return {
				...current,
				mensal: value,
				valor_fixo: 'false',
				valor_total: String(total ?? ''),
				parcelas_totais: '1',
				valor_parcela: ''
			};
		});
	}

	function changeFixedInstallment(checked) {
		setValues((current) => {
			const count = installmentCount(current);
			const wasFixed = current.valor_fixo === 'true';
			const installment = wasFixed
				? Number(current.valor_parcela)
				: current.valor_total !== ''
					? Number(current.valor_total) / count
					: Number.NaN;
			const hasInstallment =
				Number.isFinite(installment) &&
				(wasFixed || current.valor_total !== '');
			return {
				...current,
				valor_fixo: checked ? 'true' : 'false',
				valor_parcela:
					checked && hasInstallment ? String(installment) : '',
				valor_total:
					!checked && hasInstallment
						? String(installment * count)
						: current.valor_total
			};
		});
	}

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		const mensal = values.mensal === 'true';
		try {
			const response = await fetch(`/api/gasto-previsto/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome: values.nome,
					motivo: values.motivo,
					valor_total:
						displayedTotal(values) === ''
							? null
							: Number(displayedTotal(values)),
					mensal,
					valor_fixo: mensal && values.valor_fixo === 'true',
					parcelas_totais: mensal
						? Number(values.parcelas_totais)
						: null,
					valor_parcela: mensal
						? displayedInstallment(values) === ''
							? null
							: Number(displayedInstallment(values))
						: null,
					dia_cobranca_mes:
						values.dia_cobranca_mes === ''
							? null
							: Number(values.dia_cobranca_mes),
					forma_pagamento_id:
						values.forma_pagamento_id === ''
							? null
							: Number(values.forma_pagamento_id),
					tipo_id:
						values.tipo_id === '' ? null : Number(values.tipo_id),
					finalizado: values.finalizado === 'true'
				})
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign('/gasto-previsto');
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao salvar.'
			);
			setSaving(false);
		}
	}

	const mensal = values.mensal === 'true';
	const manual = mensal && values.valor_fixo === 'true';

	if (loading)
		return <p className={commonStyles.message}>Carregando...</p>;

	return (
		<section>
			<p className={commonStyles.eyebrow}>GASTOS PREVISTOS</p>
			<h1 className={commonStyles.pageTitle}>Editar cadastro</h1>
			<form className={styles.form} onSubmit={submit}>
				<div className={styles.field}>
					<label htmlFor="nome">Nome *</label>
					<input
						id="nome"
						onChange={(event) => updateValue('nome', event.target.value)}
						required
						type="text"
						value={values.nome}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="motivo">Motivo</label>
					<input
						id="motivo"
						onChange={(event) =>
							updateValue('motivo', event.target.value)
						}
						type="text"
						value={values.motivo}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="valor_total">
						Valor total{!manual && ' *'}
					</label>
					<input
						disabled={manual}
						id="valor_total"
						onChange={(event) =>
							updateValue('valor_total', event.target.value)
						}
						required={!manual}
						step="any"
						type="number"
						value={displayedTotal(values)}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="mensal">Mensal *</label>
					<select
						id="mensal"
						onChange={(event) => changeMonthly(event.target.value)}
						required
						value={values.mensal}
					>
						<option value="">Selecione</option>
						<option value="true">Sim</option>
						<option value="false">Não</option>
					</select>
				</div>
				{mensal && (
					<div className={styles.field}>
						<label htmlFor="parcelas_totais">Parcelas totais *</label>
						<input
							id="parcelas_totais"
							min="1"
							onChange={(event) =>
								updateValue(
									'parcelas_totais',
									event.target.value
								)
							}
							required
							step="1"
							type="number"
							value={values.parcelas_totais}
						/>
					</div>
				)}
				{mensal && (
					<div className={styles.field}>
						<label htmlFor="valor_parcela">
							Valor da parcela{manual && ' *'}
						</label>
						<div className={styles.valueInputRow}>
							<input
								disabled={!manual}
								id="valor_parcela"
								onChange={(event) =>
									updateValue(
										'valor_parcela',
										event.target.value
									)
								}
								required={manual}
								step="any"
								type="number"
								value={displayedInstallment(values)}
							/>
							<label className={styles.inlineCheckbox}>
								<input
									checked={manual}
									onChange={(event) =>
										changeFixedInstallment(
											event.target.checked
										)
									}
									type="checkbox"
								/>
								<span>Valor fixo</span>
							</label>
						</div>
					</div>
				)}
				<div className={styles.field}>
					<label htmlFor="dia_cobranca_mes">
						Dia da cobrança no mês *
					</label>
					<input
						id="dia_cobranca_mes"
						max="31"
						min="1"
						onChange={(event) =>
							updateValue('dia_cobranca_mes', event.target.value)
						}
						required
						step="1"
						type="number"
						value={values.dia_cobranca_mes}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="forma_pagamento_id">
						Forma de pagamento *
					</label>
					<select
						id="forma_pagamento_id"
						onChange={(event) =>
							updateValue(
								'forma_pagamento_id',
								event.target.value
							)
						}
						required
						value={values.forma_pagamento_id}
					>
						<option value="">Selecione</option>
						{formas.map((forma) => (
							<option key={forma.id} value={forma.id}>
								{forma.nome ?? `#${forma.id}`}
							</option>
						))}
					</select>
				</div>
				<div className={styles.field}>
					<label htmlFor="tipo_id">Tipo</label>
					<select
						id="tipo_id"
						onChange={(event) =>
							updateValue('tipo_id', event.target.value)
						}
						value={values.tipo_id}
					>
						<option value="">Selecione</option>
						{tipos.map((tipo) => (
							<option key={tipo.id} value={tipo.id}>
								{tipo.nome ?? `#${tipo.id}`}
							</option>
						))}
					</select>
				</div>
				<div className={styles.field}>
					<label htmlFor="finalizado">Finalizado *</label>
					<select
						id="finalizado"
						onChange={(event) =>
							updateValue('finalizado', event.target.value)
						}
						required
						value={values.finalizado}
					>
						<option value="">Selecione</option>
						<option value="true">Sim</option>
						<option value="false">Não</option>
					</select>
				</div>
				{error && (
					<p className={commonStyles.error} role="alert">
						{error}
					</p>
				)}
				<div className={styles.actions}>
					<Link
						className={styles.secondaryButton}
						href="/gasto-previsto"
					>
						Cancelar
					</Link>
					<button
						className={commonStyles.primaryButton}
						disabled={saving}
						type="submit"
					>
						{saving ? 'Salvando...' : 'Salvar cadastro'}
					</button>
				</div>
			</form>
		</section>
	);
}
