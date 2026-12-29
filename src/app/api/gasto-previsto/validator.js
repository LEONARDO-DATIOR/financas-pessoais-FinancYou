import {
	collectFields,
	parseBoolean,
	parseNumber,
	parseText,
	validateObject
} from '../_shared/validation.js';

export function validateGastoPrevisto(input) {
	const invalid = validateObject(input);
	if (invalid) return invalid;

	const normalizedInput =
		input.mensal === false
			? {
					...input,
					valor_fixo: false,
					parcelas_totais: 1,
					valor_parcela: null
				}
			: input;
	const fixedInstallment = normalizedInput.valor_fixo === true;
	const monthly = normalizedInput.mensal === true;

	const result = collectFields({
		nome: parseText(normalizedInput.nome, 'Nome'),
		motivo: parseText(normalizedInput.motivo, 'Motivo', false),
		valor_total: parseNumber(
			normalizedInput.valor_total,
			'Valor total',
			{ required: normalizedInput.valor_fixo === false }
		),
		mensal: parseBoolean(normalizedInput.mensal, 'Mensal'),
		valor_fixo: parseBoolean(normalizedInput.valor_fixo, 'Valor fixo'),
		parcelas_totais: parseNumber(
			normalizedInput.parcelas_totais,
			'Parcelas totais',
			{ required: monthly, integer: true, min: 1 }
		),
		valor_parcela: parseNumber(
			normalizedInput.valor_parcela,
			'Valor da parcela',
			{ required: fixedInstallment }
		),
		dia_cobranca_mes: parseNumber(
			normalizedInput.dia_cobranca_mes,
			'Dia da cobrança no mês',
			{ integer: true, min: 1, max: 31 }
		),
		forma_pagamento_id: parseNumber(
			normalizedInput.forma_pagamento_id,
			'Forma de pagamento'
		),
		tipo_id: parseNumber(normalizedInput.tipo_id, 'Tipo', {
			required: false
		}),
		finalizado: parseBoolean(normalizedInput.finalizado, 'Finalizado')
	});
	if ('error' in result) return result;

	const parcelas = result.values.mensal
		? result.values.parcelas_totais
		: 1;
	const valorFixo = result.values.mensal && result.values.valor_fixo;
	const valorTotal = valorFixo
		? result.values.valor_parcela * parcelas
		: result.values.valor_total;

	return {
		values: {
			...result.values,
			valor_fixo: valorFixo,
			valor_total: valorTotal,
			valor_pendente: valorTotal,
			parcelas_totais: parcelas,
			parcelas_pendentes: parcelas,
			valor_parcela: valorFixo
				? result.values.valor_parcela
				: valorTotal / parcelas
		}
	};
}
