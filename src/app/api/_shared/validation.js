export function validateObject(input) {
	return typeof input === 'object' && input !== null && !Array.isArray(input)
		? null
		: { error: 'O corpo da requisição deve ser um objeto.' };
}

function emptyValue(value) {
	return value === null || value === undefined || value === '';
}

export function parseText(value, label, required = true) {
	if (emptyValue(value)) {
		return required
			? { error: `O campo "${label}" é obrigatório.` }
			: { value: null };
	}
	if (typeof value !== 'string' || value.trim() === '') {
		return {
			error: `O campo "${label}" deve ser um texto não vazio.`
		};
	}
	return { value: value.trim() };
}

export function parseBoolean(value, label, required = true) {
	if (emptyValue(value)) {
		return required
			? { error: `O campo "${label}" é obrigatório.` }
			: { value: null };
	}
	return typeof value === 'boolean'
		? { value }
		: {
				error: `O campo "${label}" deve ser verdadeiro ou falso.`
			};
}

export function parseDate(value, label, required = true) {
	if (emptyValue(value)) {
		return required
			? { error: `O campo "${label}" é obrigatório.` }
			: { value: null };
	}
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return { error: `O campo "${label}" deve ser uma data válida.` };
	}
	const date = new Date(`${value}T00:00:00.000Z`);
	return !Number.isNaN(date.getTime()) &&
		date.toISOString().slice(0, 10) === value
		? { value }
		: { error: `O campo "${label}" deve ser uma data válida.` };
}

export function parseNumber(
	value,
	label,
	{ required = true, integer = false, min, max } = {}
) {
	if (emptyValue(value)) {
		return required
			? { error: `O campo "${label}" é obrigatório.` }
			: { value: null };
	}

	const parsed = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(parsed)) {
		return { error: `O campo "${label}" deve ser numérico.` };
	}
	if (integer && !Number.isInteger(parsed)) {
		return {
			error: `O campo "${label}" deve ser um número inteiro.`
		};
	}
	if (min !== undefined && parsed < min) {
		return {
			error: `O campo "${label}" deve ser no mínimo ${min}.`
		};
	}
	if (max !== undefined && parsed > max) {
		return {
			error: `O campo "${label}" deve ser no máximo ${max}.`
		};
	}
	return { value: parsed };
}

export function collectFields(fields) {
	const entries = Object.entries(fields);
	const invalid = entries.find(([, result]) => 'error' in result);
	if (invalid) return invalid[1];
	return {
		values: Object.fromEntries(
			entries.map(([name, result]) => [name, result.value])
		)
	};
}
