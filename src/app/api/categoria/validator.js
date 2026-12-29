import {
	collectFields,
	parseNumber,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateCategoria(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	return collectFields({
		nome: parseText(input.nome, 'Nome'),
		importancia: parseNumber(input.importancia, 'Importância (1 a 5)', {
			integer: true,
			min: 1,
			max: 5
		}),
		tipo_id: parseNumber(input.tipo_id, 'Tipo')
	});
}
