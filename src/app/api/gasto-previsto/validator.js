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

	const monthly = input.mensal === true;
	const hasInstallment =
		monthly &&
		input.valor_parcela !== null &&
		input.valor_parcela !== undefined &&
		input.valor_parcela !== '';
	const hasTotal =
		input.valor_total !== null &&
		input.valor_total !== undefined &&
		input.valor_total !== '';

	if (monthly && hasInstallment && hasTotal)
		return {
			error: 'Informe o valor total ou o valor da parcela, não ambos.'
		};

	const result = collectFields({
		nome: parseText(input.nome, 'Nome'),
		motivo: parseText(input.motivo, 'Motivo', false),
		valor_total: parseNumber(
			input.valor_total,
			'Valor total',
			{ required: !monthly || !hasInstallment }
		),
		mensal: parseBoolean(input.mensal, 'Mensal'),
		valor_fixo: parseBoolean(input.valor_fixo, 'Valor fixo'),
		parcelas_totais: parseNumber(
			monthly ? input.parcelas_totais : 1,
			'Parcelas totais',
			{ required: false, integer: true, min: 1 }
		),
		valor_parcela: parseNumber(
			monthly ? input.valor_parcela : null,
			'Valor da parcela',
			{ required: false }
		),
		dia_cobranca_mes: parseNumber(
			input.dia_cobranca_mes,
			'Dia da cobrança no mês',
			{ integer: true, min: 1, max: 31 }
		),
		forma_pagamento_id: parseNumber(
			input.forma_pagamento_id,
			'Forma de pagamento'
		),
		tipo_id: parseNumber(input.tipo_id, 'Tipo', {
			required: false
		}),
		finalizado: parseBoolean(input.finalizado, 'Finalizado')
	});
	if ('error' in result) return result;

	const parcelas = result.values.mensal
		? result.values.parcelas_totais
		: 1;
	const valorTotal = result.values.valor_parcela !== null
		? parcelas === null
			? result.values.valor_parcela
			: result.values.valor_parcela * parcelas
		: result.values.valor_total;
	const valorParcela = result.values.valor_parcela !== null
		? result.values.valor_parcela
		: parcelas === null
			? valorTotal
			: valorTotal / parcelas;

	return {
		values: {
			...result.values,
			valor_total: valorTotal,
			valor_pendente: valorTotal,
			parcelas_totais: parcelas,
			parcelas_pendentes: parcelas,
			valor_parcela: valorParcela
		}
	};
}
