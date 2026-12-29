import {
	collectFields,
	parseNumber,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateFonteRenda(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	return collectFields({
		nome: parseText(input.nome, 'Nome'),
		tempo: parseText(input.tempo, 'Tempo', false),
		valor_medio: parseNumber(input.valor_medio, 'Valor médio', {
			required: false
		})
	});
}
