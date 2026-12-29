'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import commonStyles from '../../shared/FinanceCommon.module.css';
import styles from '../../shared/Forms.module.css';

export function UpdateForm({ id }) {
	const [nome, setNome] = useState('');
	const [data, setData] = useState('');
	const [valorRecebido, setValorRecebido] = useState('');
	const [fonteRendaId, setFonteRendaId] = useState('');
	const [fontes, setFontes] = useState([]);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		let active = true;
		fetch(`/api/renda/${id}`)
			.then(async (response) => {
				if (!response.ok)
					throw new Error('Não foi possível carregar o registro.');
				return response.json();
			})
			.then((record) => {
				if (!active) return;
				setNome(record.nome ?? '');
				setData(String(record.data ?? '').slice(0, 10));
				setValorRecebido(String(record.valor_recebido ?? ''));
				setFonteRendaId(String(record.fonte_renda_id ?? ''));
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
		fetch('/api/fonte-renda')
			.then(async (response) => {
				if (!response.ok)
					throw new Error(
						'Não foi possível carregar as opções relacionadas.'
					);
				return response.json();
			})
			.then((rows) => {
				if (active) setFontes(rows);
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
			const response = await fetch(`/api/renda/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nome,
					data,
					valor_recebido:
						valorRecebido === '' ? null : Number(valorRecebido),
					fonte_renda_id:
						fonteRendaId === '' ? null : Number(fonteRendaId)
				})
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(
					result.error ?? 'Não foi possível salvar o registro.'
				);
			window.location.assign('/renda');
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
			<p className={commonStyles.eyebrow}>RENDAS</p>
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
					<label htmlFor="data">Data *</label>
					<input
						id="data"
						name="data"
						onChange={(event) => setData(event.target.value)}
						required
						type="date"
						value={data}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="valor_recebido">Valor recebido *</label>
					<input
						id="valor_recebido"
						name="valor_recebido"
						onChange={(event) =>
							setValorRecebido(event.target.value)
						}
						required
						step="any"
						type="number"
						value={valorRecebido}
					/>
				</div>
				<div className={styles.field}>
					<label htmlFor="fonte_renda_id">Fonte de renda *</label>
					<select
						id="fonte_renda_id"
						name="fonte_renda_id"
						onChange={(event) =>
							setFonteRendaId(event.target.value)
						}
						required
						value={fonteRendaId}
					>
						<option value="">Selecione</option>
						{fontes.map((fonte) => (
							<option key={fonte.id} value={fonte.id}>
								{fonte.nome ?? `#${fonte.id}`}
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
					<Link className={styles.secondaryButton} href="/renda">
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
