export const entityDefinitions = {
	tipo: {
		key: 'tipo',
		label: 'Tipos',
		table: 'tipo',
		fields: [{ name: 'nome', label: 'Nome', kind: 'text', required: true }]
	},
	categoria: {
		key: 'categoria',
		label: 'Categorias',
		table: 'categoria',
		fields: [
			{ name: 'nome', label: 'Nome', kind: 'text', required: true },
			{
				name: 'importancia',
				label: 'Importância (1 a 5)',
				kind: 'integer',
				required: true,
				min: 1,
				max: 5
			},
			{
				name: 'tipo_id',
				label: 'Tipo',
				kind: 'relation',
				relation: 'tipo',
				required: true
			}
		]
	},
	'fonte-renda': {
		key: 'fonte-renda',
		label: 'Fontes de renda',
		table: 'fonte_renda',
		fields: [
			{ name: 'nome', label: 'Nome', kind: 'text', required: true },
			{
				name: 'tempo',
				label: 'Tempo',
				kind: 'text',
				required: false
			},
			{
				name: 'valor_medio',
				label: 'Valor médio',
				kind: 'number',
				required: false
			}
		]
	},
	renda: {
		key: 'renda',
		label: 'Rendas',
		table: 'renda',
		fields: [
			{ name: 'nome', label: 'Nome', kind: 'text', required: true },
			{ name: 'data', label: 'Data', kind: 'date', required: true },
			{
				name: 'valor_recebido',
				label: 'Valor recebido',
				kind: 'number',
				required: true
			},
			{
				name: 'valor_restante',
				label: 'Valor restante',
				kind: 'number',
				required: false,
				form: false
			},
			{
				name: 'fonte_renda_id',
				label: 'Fonte de renda',
				kind: 'relation',
				relation: 'fonte-renda',
				required: true
			}
		]
	},
	'forma-pagamento': {
		key: 'forma-pagamento',
		label: 'Formas de pagamento',
		table: 'forma_pagamento',
		formDescription:
			'A forma de pagamento será usada para indicar como uma renda foi recebida e como um gasto foi pago.',
		fields: [{ name: 'nome', label: 'Nome', kind: 'text', required: true }]
	},
	'gasto-previsto': {
		key: 'gasto-previsto',
		label: 'Gastos previstos',
		table: 'gasto_previsto',
		fields: [
			{ name: 'nome', label: 'Nome', kind: 'text', required: true },
			{ name: 'motivo', label: 'Motivo', kind: 'text', required: false },
			{
				name: 'valor_total',
				label: 'Valor total',
				kind: 'number',
				required: false,
				requiredWhen: { field: 'valor_fixo', value: false }
			},
			{
				name: 'valor_pendente',
				label: 'Valor pendente',
				kind: 'number',
				required: false,
				form: false
			},
			{
				name: 'mensal',
				label: 'Mensal',
				kind: 'boolean',
				required: true
			},
			{
				name: 'valor_fixo',
				label: 'Valor fixo',
				kind: 'boolean',
				required: true,
				defaultValue: false,
				renderWith: 'valor_parcela'
			},
			{
				name: 'parcelas_totais',
				label: 'Parcelas totais',
				kind: 'integer',
				required: false,
				requiredWhen: { field: 'mensal', value: true },
				visibleWhen: { field: 'mensal', value: true },
				min: 1,
				defaultValue: 1
			},
			{
				name: 'parcelas_pendentes',
				label: 'Parcelas pendentes',
				kind: 'integer',
				required: false,
				form: false
			},
			{
				name: 'valor_parcela',
				label: 'Valor da parcela',
				kind: 'number',
				required: false,
				requiredWhen: { field: 'valor_fixo', value: true },
				visibleWhen: { field: 'mensal', value: true }
			},
			{
				name: 'dia_cobranca_mes',
				label: 'Dia da cobrança no mês',
				kind: 'integer',
				required: true,
				min: 1,
				max: 31
			},
			{
				name: 'forma_pagamento_id',
				label: 'Forma de pagamento',
				kind: 'relation',
				relation: 'forma-pagamento',
				required: true
			},
			{
				name: 'tipo_id',
				label: 'Tipo',
				kind: 'relation',
				relation: 'tipo',
				required: false
			},
			{
				name: 'finalizado',
				label: 'Finalizado',
				kind: 'boolean',
				required: true
			}
		]
	},
	gasto: {
		key: 'gasto',
		label: 'Gastos',
		table: 'gasto',
		fields: [
			{ name: 'nome', label: 'Nome', kind: 'text', required: true },
			{ name: 'motivo', label: 'Motivo', kind: 'text', required: false },
			{ name: 'data', label: 'Data', kind: 'date', required: true },
			{
				name: 'previsto',
				label: 'Previsto',
				kind: 'boolean',
				required: true
			},
			{
				name: 'gasto_previsto_id',
				label: 'Gasto previsto',
				kind: 'relation',
				relation: 'gasto-previsto',
				required: false,
				visibleWhen: { field: 'previsto', value: true }
			},
			{
				name: 'forma_pagamento_id',
				label: 'Forma de pagamento',
				kind: 'relation',
				relation: 'forma-pagamento',
				required: true
			},
			{
				name: 'categoria_id',
				label: 'Categoria',
				kind: 'relation',
				relation: 'categoria',
				required: true
			},
			{ name: 'valor', label: 'Valor', kind: 'number', required: true },
			{
				name: 'renda_id',
				label: 'Renda',
				kind: 'relation',
				relation: 'renda',
				required: true
			}
		]
	}
};

export function isEntityKey(value) {
	return Object.prototype.hasOwnProperty.call(entityDefinitions, value);
}
