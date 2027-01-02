'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';
import { QuickCreateSelect } from '../../shared/QuickCreateSelect/QuickCreateSelect.jsx';

export function UpdateForm({ id }) {
	const [values, setValues] = useState({
		nome: '',
		motivo: '',
		valor_total: '',
		mensal: '',
		valor_fixo: 'false',
		informar_valor_parcela: false,
		gasto_recorrente: false,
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
					valor_fixo: String(record.valor_fixo),
					informar_valor_parcela: false,
					gasto_recorrente:
						record.mensal && record.parcelas_totais === null,
					parcelas_totais: String(record.parcelas_totais ?? 1),
					valor_parcela: String(record.valor_parcela ?? ''),
					dia_cobranca_mes: String(record.dia_cobranca_mes ?? ''),
					forma_pagamento_id: String(record.forma_pagamento_id ?? ''),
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

	function changeMonthly(value) {
		setValues((current) => ({
			...current,
			mensal: value,
			informar_valor_parcela: false,
			gasto_recorrente: false,
			parcelas_totais: '1',
			valor_total:
				value === 'true'
					? current.valor_total
					: displayedTotal(current),
			valor_parcela: ''
		}));
	}

	function changeInstallmentEntry(checked) {
		setValues((current) => {
			if (!checked)
				return {
					...current,
					informar_valor_parcela: false,
					valor_total: displayedTotal(current)
				};

			return {
				...current,
				informar_valor_parcela: true,
				valor_parcela: displayedInstallment(current)
			};
		});
	}

	function displayedTotal(current) {
		if (current.mensal === 'true' && current.informar_valor_parcela) {
			if (current.valor_parcela === '') return '';
			const count = current.gasto_recorrente
				? 1
				: Math.max(1, Number(current.parcelas_totais) || 1);
			return String(Number(current.valor_parcela) * count);
		}
		return current.valor_total;
	}

	function displayedInstallment(current) {
		if (current.mensal === 'true' && current.informar_valor_parcela)
			return current.valor_parcela;

		const total = displayedTotal(current);
		if (total === '') return '';
		const count =
			current.mensal === 'true' && !current.gasto_recorrente
				? Math.max(1, Number(current.parcelas_totais) || 1)
				: 1;
		return String(Number(total) / count);
	}

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		const mensal = values.mensal === 'true';
		const recurring = mensal && values.gasto_recorrente;
		const enterInstallment = mensal && values.informar_valor_parcela;
		try {
			const response = await fetch(`/api/gasto-previsto/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome: values.nome,
					motivo: values.motivo,
					valor_total: enterInstallment
						? null
						: Number(values.valor_total),
					mensal,
					valor_fixo: values.valor_fixo === 'true',
					parcelas_totais:
						mensal && !recurring
							? Number(values.parcelas_totais)
							: null,
					valor_parcela: enterInstallment
						? Number(values.valor_parcela)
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
	const enterInstallment = mensal && values.informar_valor_parcela;
	const recurring = mensal && values.gasto_recorrente;

	if (loading) return <p className={commonStyles.message}>Carregando...</p>;

	return (
		<section>
			<p className={commonStyles.eyebrow}>GASTOS PREVISTOS</p>
			<h1 className={commonStyles.pageTitle}>Editar cadastro</h1>
			<form className={styles.form} onSubmit={submit}>
				<div className={styles.field}>
					<label htmlFor="nome">Nome *</label>
					<input
						id="nome"
						onChange={(event) =>
							updateValue('nome', event.target.value)
						}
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
				<div className={styles.field}>
					<label htmlFor="valor_fixo">Valor fixo *</label>
					<select
						id="valor_fixo"
						onChange={(event) =>
							updateValue('valor_fixo', event.target.value)
						}
						required
						value={values.valor_fixo}
					>
						<option value="true">Sim</option>
						<option value="false">Não</option>
					</select>
				</div>
				{mensal && (
					<div className={styles.checkboxOptions}>
						<label className={styles.inlineCheckbox}>
							<input
								checked={values.informar_valor_parcela}
								onChange={(event) =>
									changeInstallmentEntry(event.target.checked)
								}
								type="checkbox"
							/>
							<span>Informar valor da parcela</span>
						</label>
						<label className={styles.inlineCheckbox}>
							<input
								checked={values.gasto_recorrente}
								onChange={(event) =>
									updateValue(
										'gasto_recorrente',
										event.target.checked
									)
								}
								type="checkbox"
							/>
							<span>Gasto recorrente</span>
						</label>
					</div>
				)}
				{mensal && (
					<div className={styles.field}>
						<label htmlFor="parcelas_totais">
							Parcelas totais{!recurring && ' *'}
						</label>
						{recurring ? (
							<input
								disabled
								id="parcelas_totais"
								type="text"
								value="Sem limite"
							/>
						) : (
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
						)}
					</div>
				)}
				<div className={styles.field}>
					<label htmlFor="valor_total">Valor total *</label>
					<input
						disabled={enterInstallment}
						id="valor_total"
						onChange={(event) =>
							updateValue('valor_total', event.target.value)
						}
						required={!enterInstallment}
						step="any"
						type="number"
						value={displayedTotal(values)}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="valor_parcela">
						Valor da parcela{enterInstallment && ' *'}
					</label>
					<input
						disabled={!enterInstallment}
						id="valor_parcela"
						onChange={(event) =>
							updateValue('valor_parcela', event.target.value)
						}
						required={enterInstallment}
						step="any"
						type="number"
						value={displayedInstallment(values)}
					/>
				</div>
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
				<QuickCreateSelect
					entity="forma-pagamento"
					id="forma_pagamento_id"
					label="Forma de pagamento *"
					onChange={(value) =>
						updateValue('forma_pagamento_id', value)
					}
					onCreated={(forma) =>
						setFormas((current) => [...current, forma])
					}
					options={formas}
					required
					value={values.forma_pagamento_id}
				/>
				<QuickCreateSelect
					entity="tipo"
					id="tipo_id"
					label="Tipo"
					onChange={(value) => updateValue('tipo_id', value)}
					onCreated={(tipo) =>
						setTipos((current) => [...current, tipo])
					}
					options={tipos}
					value={values.tipo_id}
				/>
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
