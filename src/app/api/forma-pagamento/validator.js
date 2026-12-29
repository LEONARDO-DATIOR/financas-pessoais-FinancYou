import {
	collectFields,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateFormaPagamento(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	return collectFields({
		nome: parseText(input.nome, 'Nome')
	});
}
