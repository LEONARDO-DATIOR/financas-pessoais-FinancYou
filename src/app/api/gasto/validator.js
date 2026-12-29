import {
	collectFields,
	parseBoolean,
	parseDate,
	parseNumber,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateGasto(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	return collectFields({
		nome: parseText(input.nome, 'Nome'),
		motivo: parseText(input.motivo, 'Motivo', false),
		data: parseDate(input.data, 'Data'),
		previsto: parseBoolean(input.previsto, 'Previsto'),
		forma_pagamento_id: parseNumber(
			input.forma_pagamento_id,
			'Forma de pagamento'
		),
		categoria_id: parseNumber(input.categoria_id, 'Categoria'),
		valor: parseNumber(input.valor, 'Valor'),
		gasto_previsto_id: parseNumber(
			input.gasto_previsto_id,
			'Gasto previsto',
			{ required: false }
		),
		renda_id: parseNumber(input.renda_id, 'Renda')
	});
}
