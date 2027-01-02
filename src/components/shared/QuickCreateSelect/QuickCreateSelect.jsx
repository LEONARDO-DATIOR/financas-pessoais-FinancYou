'use client';

import { useEffect, useRef, useState } from 'react';
import commonStyles from '../FinanceCommon.module.css';
import styles from '../Forms.module.css';

const ENTITY_CONFIG = {
	tipo: {
		title: 'novo tipo',
		api: '/api/tipo'
	},
	'fonte-renda': {
		title: 'nova fonte de renda',
		api: '/api/fonte-renda'
	},
	'forma-pagamento': {
		title: 'nova forma de pagamento',
		api: '/api/forma-pagamento'
	},
	categoria: {
		title: 'nova categoria',
		api: '/api/categoria'
	},
	renda: {
		title: 'nova renda',
		api: '/api/renda'
	},
	'gasto-previsto': {
		title: 'novo gasto previsto',
		api: '/api/gasto-previsto'
	}
};

function initialValues(entity) {
	const values = {
		tipo: { nome: '' },
		'fonte-renda': { nome: '', tempo: '', valor_medio: '' },
		'forma-pagamento': { nome: '' },
		categoria: { nome: '', importancia: '', tipo_id: '' },
		renda: {
			nome: '',
			data: '',
			valor_recebido: '',
			fonte_renda_id: ''
		},
		'gasto-previsto': {
			nome: '',
			motivo: '',
			mensal: 'false',
			valor_total: '',
			valor_fixo: 'false',
			informar_valor_parcela: false,
			gasto_recorrente: false,
			parcelas_totais: '1',
			valor_parcela: '',
			dia_cobranca_mes: '',
			forma_pagamento_id: '',
			tipo_id: '',
			finalizado: 'false'
		}
	};
	return { ...values[entity] };
}

function optionLabel(row) {
	return row.nome ?? `#${row.id}`;
}

function displayedGastoTotal(values) {
	if (values.mensal === 'true' && values.informar_valor_parcela) {
		if (values.valor_parcela === '') return '';
		const count = values.gasto_recorrente
			? 1
			: Math.max(1, Number(values.parcelas_totais) || 1);
		return String(Number(values.valor_parcela) * count);
	}
	return values.valor_total;
}

function displayedGastoInstallment(values) {
	if (values.mensal === 'true' && values.informar_valor_parcela)
		return values.valor_parcela;

	const total = displayedGastoTotal(values);
	if (total === '') return '';
	const count =
		values.mensal === 'true' && !values.gasto_recorrente
			? Math.max(1, Number(values.parcelas_totais) || 1)
			: 1;
	return String(Number(total) / count);
}

function changeGastoInstallmentEntry(setValues, checked) {
	setValues((current) => {
		if (!checked)
			return {
				...current,
				informar_valor_parcela: false,
				valor_total: displayedGastoTotal(current)
			};

		return {
			...current,
			informar_valor_parcela: true,
			valor_parcela: displayedGastoInstallment(current)
		};
	});
}

export function QuickCreateSelect({
	id,
	label,
	value,
	onChange,
	options,
	entity,
	required = false,
	onCreated,
	disabled = false
}) {
	const [open, setOpen] = useState(false);
	const [values, setValues] = useState(initialValues(entity));
	const [dependencies, setDependencies] = useState({
		tipos: [],
		'fontes-renda': [],
		'formas-pagamento': []
	});
	const [error, setError] = useState('');
	const [saving, setSaving] = useState(false);
	const modalFormRef = useRef(null);
	const config = ENTITY_CONFIG[entity];

	useEffect(() => {
		if (!open) return undefined;

		setValues(initialValues(entity));
		setError('');
		setSaving(false);

		const urls = [];
		if (entity === 'categoria') urls.push('/api/tipo');
		if (entity === 'renda') urls.push('/api/fonte-renda');
		if (entity === 'gasto-previsto') {
			urls.push('/api/forma-pagamento');
			urls.push('/api/tipo');
		}
		if (!urls.length) return undefined;

		let active = true;
		Promise.all(urls.map((url) => fetch(url)))
			.then(async (responses) => {
				if (responses.some((response) => !response.ok))
					throw new Error('Não foi possível carregar opções.');
				return Promise.all(
					responses.map((response) => response.json())
				);
			})
			.then((rows) => {
				if (!active) return;
				if (entity === 'categoria')
					setDependencies((current) => ({
						...current,
						tipos: rows[0]
					}));
				if (entity === 'renda')
					setDependencies((current) => ({
						...current,
						'fontes-renda': rows[0]
					}));
				if (entity === 'gasto-previsto') {
					setDependencies((current) => ({
						...current,
						'formas-pagamento': rows[0],
						tipos: rows[1]
					}));
				}
			})
			.catch((reason) => {
				if (active)
					setError(
						reason instanceof Error
							? reason.message
							: 'Não foi possível carregar opções.'
					);
			});

		return () => {
			active = false;
		};
	}, [entity, open]);

	useEffect(() => {
		if (!open) return undefined;
		function onKeyDown(event) {
			if (event.key === 'Escape') setOpen(false);
		}
		document.addEventListener('keydown', onKeyDown);
		return () => document.removeEventListener('keydown', onKeyDown);
	}, [open]);

	function updateValue(name, nextValue) {
		setValues((current) => ({ ...current, [name]: nextValue }));
	}

	async function submit(event) {
		event.preventDefault();
		const invalidField = Array.from(
			modalFormRef.current.querySelectorAll('input, select')
		).find((field) => !field.checkValidity());
		if (invalidField) {
			invalidField.reportValidity();
			return;
		}
		setError('');
		setSaving(true);

		let payload = { ...values };
		if (entity === 'tipo' || entity === 'forma-pagamento')
			payload = { nome: values.nome };
		if (entity === 'fonte-renda') {
			payload = {
				nome: values.nome,
				tempo: values.tempo,
				valor_medio:
					values.valor_medio === ''
						? null
						: Number(values.valor_medio)
			};
		}
		if (entity === 'categoria') {
			payload = {
				nome: values.nome,
				importancia: Number(values.importancia),
				tipo_id: Number(values.tipo_id)
			};
		}
		if (entity === 'renda') {
			payload = {
				nome: values.nome,
				data: values.data,
				valor_recebido: Number(values.valor_recebido),
				fonte_renda_id: Number(values.fonte_renda_id)
			};
		}
		if (entity === 'gasto-previsto') {
			const monthly = values.mensal === 'true';
			const enterInstallment = monthly && values.informar_valor_parcela;
			const recurring = monthly && values.gasto_recorrente;
			payload = {
				nome: values.nome,
				motivo: values.motivo,
				valor_total: enterInstallment
					? null
					: Number(values.valor_total),
				mensal: monthly,
				valor_fixo: values.valor_fixo === 'true',
				parcelas_totais:
					monthly && !recurring
						? Number(values.parcelas_totais)
						: null,
				valor_parcela: enterInstallment
					? Number(values.valor_parcela)
					: null,
				dia_cobranca_mes: Number(values.dia_cobranca_mes),
				forma_pagamento_id: Number(values.forma_pagamento_id),
				tipo_id: values.tipo_id === '' ? null : Number(values.tipo_id),
				finalizado: values.finalizado === 'true'
			};
		}

		try {
			const response = await fetch(config.api, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);

			onChange(String(result.id));
			onCreated?.(result);
			setSaving(false);
			setOpen(false);
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Não foi possível salvar o registro.'
			);
			setSaving(false);
		}
	}

	const monthly = values.mensal === 'true';
	const enterInstallment = monthly && values.informar_valor_parcela;
	const recurring = monthly && values.gasto_recorrente;

	function handleFormKeyDown(event) {
		if (
			event.key === 'Enter' &&
			event.target instanceof HTMLInputElement &&
			event.target.type !== 'submit' &&
			!event.nativeEvent.isComposing
		) {
			event.preventDefault();
			submit(event);
		}
	}

	return (
		<div className={styles.field}>
			<label htmlFor={id}>{label}</label>
			<div className={styles.relatedSelectRow}>
				<select
					id={id}
					name={id}
					onChange={(event) => onChange(event.target.value)}
					required={required}
					value={value}
					disabled={disabled}
				>
					<option value="">Selecione</option>
					{options.map((option) => (
						<option key={option.id} value={option.id}>
							{optionLabel(option)}
						</option>
					))}
				</select>
				<button
					aria-label={`Cadastrar ${config.title}`}
					className={styles.quickAddButton}
					disabled={disabled}
					onClick={() => setOpen(true)}
					title={`Cadastrar ${config.title}`}
					type="button"
				>
					+
				</button>
			</div>

			{open && (
				<div
					className={styles.modalBackdrop}
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setOpen(false);
					}}
				>
					<section
						aria-labelledby="quick-create-title"
						aria-modal="true"
						className={styles.modal}
						role="dialog"
					>
						<div className={styles.modalHeader}>
							<h2 id="quick-create-title">
								Cadastrar {config.title}
							</h2>
							<button
								aria-label="Fechar"
								className={styles.modalClose}
								onClick={() => setOpen(false)}
								type="button"
							>
								×
							</button>
						</div>
						<div
							aria-label={`Cadastrar ${config.title}`}
							className={styles.quickCreateForm}
							onKeyDown={handleFormKeyDown}
							ref={modalFormRef}
							role="form"
						>
							{(entity === 'tipo' ||
								entity === 'fonte-renda' ||
								entity === 'forma-pagamento' ||
								entity === 'categoria' ||
								entity === 'renda' ||
								entity === 'gasto-previsto') && (
								<div className={styles.field}>
									<label htmlFor="quick-nome">Nome *</label>
									<input
										id="quick-nome"
										onChange={(event) =>
											updateValue(
												'nome',
												event.target.value
											)
										}
										required
										type="text"
										value={values.nome}
									/>
								</div>
							)}

							{entity === 'fonte-renda' && (
								<>
									<div className={styles.field}>
										<label htmlFor="quick-tempo">
											Tempo
										</label>
										<input
											id="quick-tempo"
											onChange={(event) =>
												updateValue(
													'tempo',
													event.target.value
												)
											}
											type="text"
											value={values.tempo}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-valor-medio">
											Valor médio
										</label>
										<input
											id="quick-valor-medio"
											onChange={(event) =>
												updateValue(
													'valor_medio',
													event.target.value
												)
											}
											step="any"
											type="number"
											value={values.valor_medio}
										/>
									</div>
								</>
							)}

							{entity === 'categoria' && (
								<>
									<div className={styles.field}>
										<label htmlFor="quick-importancia">
											Importância (1 a 5) *
										</label>
										<input
											id="quick-importancia"
											max="5"
											min="1"
											onChange={(event) =>
												updateValue(
													'importancia',
													event.target.value
												)
											}
											required
											step="1"
											type="number"
											value={values.importancia}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-tipo">
											Tipo *
										</label>
										<select
											id="quick-tipo"
											onChange={(event) =>
												updateValue(
													'tipo_id',
													event.target.value
												)
											}
											required
											value={values.tipo_id}
										>
											<option value="">Selecione</option>
											{dependencies.tipos.map((tipo) => (
												<option
													key={tipo.id}
													value={tipo.id}
												>
													{optionLabel(tipo)}
												</option>
											))}
										</select>
									</div>
								</>
							)}

							{entity === 'renda' && (
								<>
									<div className={styles.field}>
										<label htmlFor="quick-data">
											Data *
										</label>
										<input
											id="quick-data"
											onChange={(event) =>
												updateValue(
													'data',
													event.target.value
												)
											}
											required
											type="date"
											value={values.data}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-valor-recebido">
											Valor recebido *
										</label>
										<input
											id="quick-valor-recebido"
											onChange={(event) =>
												updateValue(
													'valor_recebido',
													event.target.value
												)
											}
											required
											step="any"
											type="number"
											value={values.valor_recebido}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-fonte">
											Fonte de renda *
										</label>
										<select
											id="quick-fonte"
											onChange={(event) =>
												updateValue(
													'fonte_renda_id',
													event.target.value
												)
											}
											required
											value={values.fonte_renda_id}
										>
											<option value="">Selecione</option>
											{dependencies['fontes-renda'].map(
												(fonte) => (
													<option
														key={fonte.id}
														value={fonte.id}
													>
														{optionLabel(fonte)}
													</option>
												)
											)}
										</select>
									</div>
								</>
							)}

							{entity === 'gasto-previsto' && (
								<>
									<div className={styles.field}>
										<label htmlFor="quick-motivo">
											Motivo
										</label>
										<input
											id="quick-motivo"
											onChange={(event) =>
												updateValue(
													'motivo',
													event.target.value
												)
											}
											type="text"
											value={values.motivo}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-mensal">
											Mensal *
										</label>
										<select
											id="quick-mensal"
											onChange={(event) =>
												setValues((current) => ({
													...current,
													mensal: event.target.value,
													informar_valor_parcela: false,
													gasto_recorrente: false,
													parcelas_totais: '1',
													valor_total:
														event.target.value ===
														'true'
															? current.valor_total
															: displayedGastoTotal(
																	current
																),
													valor_parcela: ''
												}))
											}
											required
											value={values.mensal}
										>
											<option value="false">Não</option>
											<option value="true">Sim</option>
										</select>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-valor-fixo">
											Valor fixo
										</label>
										<select
											id="quick-valor-fixo"
											onChange={(event) =>
												updateValue(
													'valor_fixo',
													event.target.value
												)
											}
											value={values.valor_fixo}
										>
											<option value="false">Não</option>
											<option value="true">Sim</option>
										</select>
									</div>
									{monthly && (
										<div className={styles.checkboxOptions}>
											<label
												className={
													styles.inlineCheckbox
												}
											>
												<input
													checked={
														values.informar_valor_parcela
													}
													onChange={(event) =>
														changeGastoInstallmentEntry(
															setValues,
															event.target.checked
														)
													}
													type="checkbox"
												/>
												<span>
													Informar valor da parcela
												</span>
											</label>
											<label
												className={
													styles.inlineCheckbox
												}
											>
												<input
													checked={
														values.gasto_recorrente
													}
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
									{monthly && (
										<div className={styles.field}>
											<label htmlFor="quick-parcelas">
												Parcelas totais
												{!recurring && ' *'}
											</label>
											{recurring ? (
												<input
													disabled
													id="quick-parcelas"
													type="text"
													value="Sem limite"
												/>
											) : (
												<input
													id="quick-parcelas"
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
													value={
														values.parcelas_totais
													}
												/>
											)}
										</div>
									)}
									<div className={styles.field}>
										<label htmlFor="quick-valor-total">
											Valor total *
										</label>
										<input
											disabled={enterInstallment}
											id="quick-valor-total"
											onChange={(event) =>
												updateValue(
													'valor_total',
													event.target.value
												)
											}
											required={!enterInstallment}
											step="any"
											type="number"
											value={displayedGastoTotal(values)}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-valor-parcela">
											Valor da parcela
											{enterInstallment && ' *'}
										</label>
										<input
											disabled={!enterInstallment}
											id="quick-valor-parcela"
											onChange={(event) =>
												updateValue(
													'valor_parcela',
													event.target.value
												)
											}
											required={enterInstallment}
											step="any"
											type="number"
											value={displayedGastoInstallment(
												values
											)}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-dia">
											Dia da cobrança no mês *
										</label>
										<input
											id="quick-dia"
											max="31"
											min="1"
											onChange={(event) =>
												updateValue(
													'dia_cobranca_mes',
													event.target.value
												)
											}
											required
											step="1"
											type="number"
											value={values.dia_cobranca_mes}
										/>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-forma">
											Forma de pagamento *
										</label>
										<select
											id="quick-forma"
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
											{dependencies[
												'formas-pagamento'
											].map((forma) => (
												<option
													key={forma.id}
													value={forma.id}
												>
													{optionLabel(forma)}
												</option>
											))}
										</select>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-tipo-gasto">
											Tipo
										</label>
										<select
											id="quick-tipo-gasto"
											onChange={(event) =>
												updateValue(
													'tipo_id',
													event.target.value
												)
											}
											value={values.tipo_id}
										>
											<option value="">Selecione</option>
											{dependencies.tipos.map((tipo) => (
												<option
													key={tipo.id}
													value={tipo.id}
												>
													{optionLabel(tipo)}
												</option>
											))}
										</select>
									</div>
									<div className={styles.field}>
										<label htmlFor="quick-finalizado">
											Finalizado *
										</label>
										<select
											id="quick-finalizado"
											onChange={(event) =>
												updateValue(
													'finalizado',
													event.target.value
												)
											}
											required
											value={values.finalizado}
										>
											<option value="false">Não</option>
											<option value="true">Sim</option>
										</select>
									</div>
								</>
							)}

							{error && (
								<p className={commonStyles.error} role="alert">
									{error}
								</p>
							)}
							<div className={styles.modalActions}>
								<button
									className={styles.secondaryButton}
									onClick={() => setOpen(false)}
									type="button"
								>
									Cancelar
								</button>
								<button
									className={commonStyles.primaryButton}
									disabled={saving}
									onClick={submit}
									type="button"
								>
									{saving ? 'Salvando...' : 'Salvar cadastro'}
								</button>
							</div>
						</div>
					</section>
				</div>
			)}
		</div>
	);
}
