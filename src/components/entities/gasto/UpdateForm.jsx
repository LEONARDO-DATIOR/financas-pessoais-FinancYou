'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

export function UpdateForm({ id }) {
	const [values, setValues] = useState({
		nome: '',
		motivo: '',
		data: '',
		previsto: '',
		gasto_previsto_id: '',
		forma_pagamento_id: '',
		categoria_id: '',
		valor: '',
		renda_id: ''
	});
	const [options, setOptions] = useState({
		previstos: [],
		formas: [],
		categorias: [],
		rendas: []
	});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		let active = true;
		fetch(`/api/gasto/${id}`)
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
					data: String(record.data ?? '').slice(0, 10),
					previsto: String(record.previsto),
					gasto_previsto_id: String(record.gasto_previsto_id ?? ''),
					forma_pagamento_id: String(record.forma_pagamento_id ?? ''),
					categoria_id: String(record.categoria_id ?? ''),
					valor: String(record.valor ?? ''),
					renda_id: String(record.renda_id ?? '')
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
		Promise.all([
			fetch('/api/gasto-previsto'),
			fetch('/api/forma-pagamento'),
			fetch('/api/categoria'),
			fetch('/api/renda')
		])
			.then(async (responses) => {
				if (responses.some((response) => !response.ok))
					throw new Error(
						'Não foi possível carregar as opções relacionadas.'
					);
				return Promise.all(responses.map((response) => response.json()));
			})
			.then(([previstos, formas, categorias, rendas]) => {
				if (active) setOptions({ previstos, formas, categorias, rendas });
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

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		try {
			const response = await fetch(`/api/gasto/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome: values.nome,
					motivo: values.motivo,
					data: values.data,
					previsto: values.previsto === 'true',
					gasto_previsto_id:
						values.previsto === 'true' &&
						values.gasto_previsto_id !== ''
							? Number(values.gasto_previsto_id)
							: null,
					forma_pagamento_id:
						values.forma_pagamento_id === ''
							? null
							: Number(values.forma_pagamento_id),
					categoria_id:
						values.categoria_id === ''
							? null
							: Number(values.categoria_id),
					valor: values.valor === '' ? null : Number(values.valor),
					renda_id:
						values.renda_id === '' ? null : Number(values.renda_id)
				})
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign('/gasto');
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao salvar.'
			);
			setSaving(false);
		}
	}

	function optionsFor(rows) {
		return rows.map((row) => ({
			value: String(row.id),
			label: String(row.nome ?? `#${row.id}`)
		}));
	}

	if (loading)
		return <p className={commonStyles.message}>Carregando...</p>;

	return (
		<section>
			<p className={commonStyles.eyebrow}>GASTOS</p>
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
						onChange={(event) => updateValue('motivo', event.target.value)}
						type="text"
						value={values.motivo}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="data">Data *</label>
					<input
						id="data"
						onChange={(event) => updateValue('data', event.target.value)}
						required
						type="date"
						value={values.data}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="previsto">Previsto *</label>
					<select
						id="previsto"
						onChange={(event) => {
							updateValue('previsto', event.target.value);
							if (event.target.value !== 'true')
								updateValue('gasto_previsto_id', '');
						}}
						required
						value={values.previsto}
					>
						<option value="">Selecione</option>
						<option value="true">Sim</option>
						<option value="false">Não</option>
					</select>
				</div>
				{values.previsto === 'true' && (
					<div className={styles.field}>
						<label htmlFor="gasto_previsto_id">Gasto previsto</label>
						<select
							id="gasto_previsto_id"
							onChange={(event) =>
								updateValue(
									'gasto_previsto_id',
									event.target.value
								)
							}
							value={values.gasto_previsto_id}
						>
							<option value="">Selecione</option>
							{optionsFor(options.previstos).map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
					</div>
				)}
				<div className={styles.field}>
					<label htmlFor="forma_pagamento_id">Forma de pagamento *</label>
					<select
						id="forma_pagamento_id"
						onChange={(event) =>
							updateValue('forma_pagamento_id', event.target.value)
						}
						required
						value={values.forma_pagamento_id}
					>
						<option value="">Selecione</option>
						{optionsFor(options.formas).map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
				<div className={styles.field}>
					<label htmlFor="categoria_id">Categoria *</label>
					<select
						id="categoria_id"
						onChange={(event) =>
							updateValue('categoria_id', event.target.value)
						}
						required
						value={values.categoria_id}
					>
						<option value="">Selecione</option>
						{optionsFor(options.categorias).map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
				<div className={styles.field}>
					<label htmlFor="valor">Valor *</label>
					<input
						id="valor"
						onChange={(event) => updateValue('valor', event.target.value)}
						required
						step="any"
						type="number"
						value={values.valor}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="renda_id">Renda *</label>
					<select
						id="renda_id"
						onChange={(event) =>
							updateValue('renda_id', event.target.value)
						}
						required
						value={values.renda_id}
					>
						<option value="">Selecione</option>
						{optionsFor(options.rendas).map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
				{error && (
					<p className={commonStyles.error} role="alert">
						{error}
					</p>
				)}
				<div className={styles.actions}>
					<Link className={styles.secondaryButton} href="/gasto">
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
