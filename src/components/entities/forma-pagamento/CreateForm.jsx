'use client';

import { useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

const description =
	'A forma de pagamento será usada para indicar como uma renda foi ' +
	'recebida e como um gasto foi pago.';

export function CreateForm() {
	const [nome, setNome] = useState('');
	const [error, setError] = useState('');
	const [saving, setSaving] = useState(false);

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		try {
			const response = await fetch('/api/forma-pagamento', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nome })
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign('/forma-pagamento');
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
			<p className={commonStyles.eyebrow}>FORMAS DE PAGAMENTO</p>
			<h1 className={commonStyles.pageTitle}>Novo cadastro</h1>
			<form className={styles.form} onSubmit={submit}>
				<p className={styles.description}>{description}</p>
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
				{error && (
					<p className={commonStyles.error} role="alert">
						{error}
					</p>
				)}
				<div className={styles.actions}>
					<Link
						className={styles.secondaryButton}
						href="/forma-pagamento"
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
