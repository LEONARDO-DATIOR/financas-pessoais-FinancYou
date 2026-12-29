import {
	collectFields,
	parseDate,
	parseNumber,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateRenda(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	const result = collectFields({
		nome: parseText(input.nome, 'Nome'),
		data: parseDate(input.data, 'Data'),
		valor_recebido: parseNumber(input.valor_recebido, 'Valor recebido'),
		fonte_renda_id: parseNumber(input.fonte_renda_id, 'Fonte de renda')
	});
	if ('error' in result) return result;

	return {
		values: {
			...result.values,
			valor_restante: result.values.valor_recebido
		}
	};
}
