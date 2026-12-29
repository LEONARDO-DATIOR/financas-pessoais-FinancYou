'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

export function UpdateForm({ id }) {
	const [nome, setNome] = useState('');
	const [importancia, setImportancia] = useState('');
	const [tipoId, setTipoId] = useState('');
	const [tipos, setTipos] = useState([]);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		let active = true;
		fetch(`/api/categoria/${id}`)
			.then(async (response) => {
				if (!response.ok)
					throw new Error('Não foi possível carregar o registro.');
				return response.json();
			})
			.then((record) => {
				if (!active) return;
				setNome(record.nome ?? '');
				setImportancia(String(record.importancia ?? ''));
				setTipoId(String(record.tipo_id ?? ''));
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
		fetch('/api/tipo')
			.then(async (response) => {
				if (!response.ok)
					throw new Error(
						'Não foi possível carregar as opções relacionadas.'
					);
				return response.json();
			})
			.then((rows) => {
				if (active) setTipos(rows);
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

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		try {
			const response = await fetch(`/api/categoria/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome,
					importancia: importancia === '' ? null : Number(importancia),
					tipo_id: tipoId === '' ? null : Number(tipoId)
				})
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(result.error ?? 'Não foi possível salvar o registro.');
			window.location.assign('/categoria');
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao salvar.'
			);
			setSaving(false);
		}
	}

	if (loading)
		return <p className={commonStyles.message}>Carregando...</p>;

	return (
		<section>
			<p className={commonStyles.eyebrow}>CATEGORIAS</p>
			<h1 className={commonStyles.pageTitle}>Editar cadastro</h1>
			<form className={styles.form} onSubmit={submit}>
				<div className={styles.field}>
					<label htmlFor="nome">Nome *</label>
					<input
						id="nome"
						name="nome"
						onChange={(event) => setNome(event.target.value)}
						required
						type="text"
						value={nome}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="importancia">Importância (1 a 5) *</label>
					<input
						id="importancia"
						max="5"
						min="1"
						name="importancia"
						onChange={(event) =>
							setImportancia(event.target.value)
						}
						required
						step="1"
						type="number"
						value={importancia}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="tipo_id">Tipo *</label>
					<select
						id="tipo_id"
						name="tipo_id"
						onChange={(event) => setTipoId(event.target.value)}
						required
						value={tipoId}
					>
						<option value="">Selecione</option>
						{tipos.map((tipo) => (
							<option key={tipo.id} value={tipo.id}>
								{tipo.nome ?? `#${tipo.id}`}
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
					<Link className={styles.secondaryButton} href="/categoria">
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
