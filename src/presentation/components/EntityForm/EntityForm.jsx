'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { entityDefinitions } from '@/domain/entities/definitions';
import styles from './EntityForm.module.css';
import commonStyles from '../shared/FinanceCommon.module.css';

function inputValue(value, field) {
	if (value === null || value === undefined) return '';
	if (field.kind === 'date' && typeof value === 'string')
		return value.slice(0, 10);
	return String(value);
}

export function EntityForm({ entity, id }) {
	const definition = entityDefinitions[entity];
	const [values, setValues] = useState({});
	const [options, setOptions] = useState({});
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(Boolean(id));
	const [saving, setSaving] = useState(false);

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
				const value = values[field.name] ?? '';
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
				{definition.fields.map((field) => (
					<label className={styles.field} key={field.name}>
						<span>
							{field.label}
							{field.required && ' *'}
						</span>
						{field.kind === 'relation' ? (
							<select
								required={field.required}
								value={values[field.name] ?? ''}
								onChange={(event) =>
									setValues((current) => ({
										...current,
										[field.name]: event.target.value
									}))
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
												option.nome ?? `#${option.id}`
											)}
										</option>
									)
								)}
							</select>
						) : field.kind === 'boolean' ? (
							<select
								required
								value={values[field.name] ?? ''}
								onChange={(event) =>
									setValues((current) => ({
										...current,
										[field.name]: event.target.value
									}))
								}
							>
								<option value="">Selecione</option>
								<option value="true">Sim</option>
								<option value="false">Não</option>
							</select>
						) : (
							<input
								required={field.required}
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
								value={values[field.name] ?? ''}
								onChange={(event) =>
									setValues((current) => ({
										...current,
										[field.name]: event.target.value
									}))
								}
							/>
						)}
					</label>
				))}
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
