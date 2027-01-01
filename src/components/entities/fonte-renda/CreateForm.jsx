'use client';

import { useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

export function CreateForm() {
	const [nome, setNome] = useState('');
	const [tempo, setTempo] = useState('');
	const [valorMedio, setValorMedio] = useState('');
	const [error, setError] = useState('');
	const [saving, setSaving] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		try {
			const response = await fetch('/api/fonte-renda', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome,
					tempo,
					valor_medio: valorMedio === '' ? null : Number(valorMedio)
				})
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign('/fonte-renda');
		} catch (reason) {
			setError(
				reason instanceof Error
					? reason.message
					: 'Ocorreu um erro ao salvar.'
			);
			setSaving(false);
		}
	}

	return (
		<section>
			<p className={commonStyles.eyebrow}>FONTES DE RENDA</p>
			<h1 className={commonStyles.pageTitle}>Novo cadastro</h1>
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
					<label htmlFor="tempo">Tempo em meses *</label>
					<input
						id="tempo"
						name="tempo"
						onChange={(event) => setTempo(event.target.value)}
						required
						type="text"
						value={tempo}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="valor_medio">Valor recebimento *</label>
					<input
						id="valor_medio"
						name="valor_medio"
						onChange={(event) => setValorMedio(event.target.value)}
						required
						step="any"
						type="number"
						value={valorMedio}
					/>
				</div>
				{error && (
					<p className={commonStyles.error} role="alert">
						{error}
					</p>
				)}
				<div className={styles.actions}>
					<Link
						className={styles.secondaryButton}
						href="/fonte-renda"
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
