'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { entityDefinitions } from '@financyou/domain/entities';
import styles from './EntityForm.module.css';
import commonStyles from '../shared/FinanceCommon.module.css';

function inputValue(value, field) {
	if (value === null || value === undefined) return '';
	if (field.kind === 'date' && typeof value === 'string')
		return value.slice(0, 10);
	return String(value);
}

function matchesCondition(values, condition) {
	return String(values[condition.field] ?? '') === String(condition.value);
}

export function EntityForm({ entity, id }) {
	const definition = entityDefinitions[entity];
	const [values, setValues] = useState(() =>
		Object.fromEntries(
			definition.fields
				.filter((field) => field.defaultValue !== undefined)
				.map((field) => [field.name, String(field.defaultValue)])
		)
	);
	const [options, setOptions] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(Boolean(id));
	const [saving, setSaving] = useState(false);

	function isVisible(field) {
		return (
			!field.visibleWhen ||
			matchesCondition(values, field.visibleWhen)
		);
	}

	function isRequired(field) {
		return (
			field.required ||
			(field.requiredWhen &&
				matchesCondition(values, field.requiredWhen))
		);
	}

	function installmentCount(currentValues) {
		return currentValues.mensal === 'true'
			? Math.max(1, Number(currentValues.parcelas_totais) || 1)
			: 1;
	}

	function displayValue(field) {
		if (
			entity !== 'gasto-previsto' ||
			values.mensal !== 'true' ||
			!['valor_total', 'valor_parcela'].includes(field.name)
		) {
			return values[field.name] ?? '';
		}

		const manualInstallment = values.valor_fixo === 'true';
		const total = Number(values.valor_total);
		const installment = Number(values.valor_parcela);
		const count = installmentCount(values);
		if (
			field.name === 'valor_parcela' &&
			!manualInstallment &&
			values.valor_total !== '' &&
			Number.isFinite(total)
		) {
			return String(total / count);
		}
		if (
			field.name === 'valor_total' &&
			manualInstallment &&
			values.valor_parcela !== '' &&
			Number.isFinite(installment)
		) {
			return String(installment * count);
		}
		return values[field.name] ?? '';
	}

	function updateValue(field, value) {
		setValues((current) => {
			if (
				entity === 'gasto-previsto' &&
				field === 'mensal' &&
				value === 'false'
			) {
				const currentCount = installmentCount(current);
				const total =
					current.valor_fixo === 'true' &&
					current.valor_parcela !== ''
						? Number(current.valor_parcela) * currentCount
						: current.valor_total;
				return {
					...current,
					mensal: value,
					valor_fixo: 'false',
					valor_total: String(total ?? ''),
					parcelas_totais: '1'
				};
			}
			return { ...current, [field]: value };
		});
	}

	function toggleFixedInstallment(checked) {
		setValues((current) => {
			const count = installmentCount(current);
			const wasFixed = current.valor_fixo === 'true';
			const total = Number(current.valor_total);
			const installment = wasFixed
				? Number(current.valor_parcela)
				: current.valor_total !== ''
					? total / count
					: Number.NaN;
			const hasInstallment =
				Number.isFinite(installment) &&
				(wasFixed || current.valor_total !== '');

			return {
				...current,
				valor_fixo: checked ? 'true' : 'false',
				valor_total: checked
					? current.valor_total
					: hasInstallment
						? String(installment * count)
						: current.valor_total,
				valor_parcela:
					checked && hasInstallment ? String(installment) : ''
			};
		});
	}

	useEffect(() => {
		let active = true;
		async function loadRelations() {
			const relations = Array.from(
				new Set(
					definition.fields.flatMap((field) =>
						field.relation ? [field.relation] : []
					)
				)
			);
			const entries = await Promise.all(
				relations.map(async (relation) => {
					const response = await fetch(`/api/${relation}`);
					if (!response.ok)
						throw new Error(
							'Não foi possível carregar as opções relacionadas.'
						);
					return [relation, await response.json()];
				})
			);
			if (active) setOptions(Object.fromEntries(entries));
		}
		void loadRelations().catch((reason) => {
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
	}, [entity, definition.fields]);

	useEffect(() => {
		if (!id) return;
		let active = true;
		fetch(`/api/${entity}/${id}`)
			.then(async (response) => {
				if (!response.ok)
					throw new Error('Não foi possível carregar o registro.');
				const record = await response.json();
				if (active) {
					setValues(
						Object.fromEntries(
							definition.fields.map((field) => [
								field.name,
								inputValue(record[field.name], field)
							])
						)
					);
				}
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
	}, [entity, id, definition.fields]);

	async function submit(event) {
		event.preventDefault();
		setSaving(true);
		setError('');
		const payload = Object.fromEntries(
			definition.fields.map((field) => {
				const value =
					field.form === false
						? ''
						: !isVisible(field)
							? ''
							: displayValue(field);
				if (field.kind === 'boolean')
					return [field.name, value === 'true'];
				if (
					field.kind === 'number' ||
					field.kind === 'integer' ||
					field.kind === 'relation'
				) {
					return [field.name, value === '' ? null : Number(value)];
				}
				return [field.name, value];
			})
		);

		try {
			const response = await fetch(
				id ? `/api/${entity}/${id}` : `/api/${entity}`,
				{
					method: id ? 'PUT' : 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload)
				}
			);
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign(`/${entity}`);
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao salvar.'
			);
			setSaving(false);
		}
	}

	if (loading) return <p className={commonStyles.message}>Carregando...</p>;

	return (
		<section>
			<p className={commonStyles.eyebrow}>
				{definition.label.toLocaleUpperCase('pt-BR')}
			</p>
			<h1 className={commonStyles.pageTitle}>
				{id ? 'Editar cadastro' : 'Novo cadastro'}
			</h1>
			<form className={styles.form} onSubmit={submit}>
				{definition.formDescription && (
					<p className={styles.formDescription}>
						{definition.formDescription}
					</p>
				)}
				{definition.fields
					.filter(
						(field) =>
							field.form !== false &&
							!field.renderWith &&
							isVisible(field)
					)
					.map((field) => {
						const required = isRequired(field);
						const isManualToggle = field.name === 'valor_parcela';
						const manualToggle = definition.fields.find(
							(candidate) => candidate.renderWith === field.name
						);
						const manual = values.valor_fixo === 'true';
						const disabledTotal =
							entity === 'gasto-previsto' &&
							field.name === 'valor_total' &&
							values.mensal === 'true' &&
							manual;
						return (
							<label className={styles.field} key={field.name}>
								<span>
									{field.label}
									{required && ' *'}
								</span>
								{field.kind === 'relation' ? (
									<select
										required={required}
										value={values[field.name] ?? ''}
										onChange={(event) =>
											updateValue(
												field.name,
												event.target.value
											)
										}
									>
										<option value="">Selecione</option>
										{(options[field.relation] ?? []).map(
											(option) => (
												<option
													key={option.id}
													value={option.id}
												>
													{String(
														option.nome ??
															`#${option.id}`
													)}
												</option>
											)
										)}
									</select>
								) : field.kind === 'boolean' ? (
									<select
										required={required}
										value={values[field.name] ?? ''}
										onChange={(event) =>
											updateValue(
												field.name,
												event.target.value
											)
										}
									>
										<option value="">Selecione</option>
										<option value="true">Sim</option>
										<option value="false">Não</option>
									</select>
								) : (
									<div
										className={
											isManualToggle
												? styles.valueInputRow
												: undefined
										}
									>
										<input
											required={required}
											disabled={
												disabledTotal ||
												(isManualToggle && !manual)
											}
											type={
												field.kind === 'integer' ||
												field.kind === 'number'
													? 'number'
													: field.kind
											}
											min={field.min}
											max={field.max}
											step={
												field.kind === 'number'
													? 'any'
													: field.kind === 'integer'
														? '1'
														: undefined
											}
											value={displayValue(field)}
											onChange={(event) =>
												updateValue(
													field.name,
													event.target.value
												)
											}
										/>
										{manualToggle &&
											values.mensal === 'true' && (
												<span
													className={
														styles.inlineCheckbox
													}
												>
													<input
														checked={manual}
														onChange={(event) =>
															toggleFixedInstallment(
																event.target
																	.checked
															)
														}
														aria-label="Informar o valor da parcela manualmente"
														type="checkbox"
													/>
													<span>
														Informar manualmente
													</span>
												</span>
											)}
									</div>
								)}
							</label>
						);
					})}
				{error && (
					<p className={commonStyles.error} role="alert">
						{error}
					</p>
				)}
				<div className={styles.formActions}>
					<Link
						className={styles.secondaryButton}
						href={`/${entity}`}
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
