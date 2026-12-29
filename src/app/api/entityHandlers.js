import { EntityService } from '@financyou/backend/application/EntityService';
import { entityDefinitions } from '@financyou/domain/entities';
import { PostgresEntityRepository } from '@financyou/backend/infrastructure/PostgresEntityRepository';
import { NextResponse } from 'next/server';

const service = new EntityService(new PostgresEntityRepository());

function isObject(value) {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseField(field, value, required = field.required) {
	if (value === null || value === undefined || value === '') {
		return required
			? { error: `O campo "${field.label}" é obrigatório.` }
			: { value: null };
	}

	if (field.kind === 'text') {
		if (typeof value !== 'string' || value.trim() === '') {
			return {
				error: `O campo "${field.label}" deve ser um texto não vazio.`
			};
		}
		return { value: value.trim() };
	}

	if (field.kind === 'boolean') {
		return typeof value === 'boolean'
			? { value }
			: {
					error: `O campo "${field.label}" deve ser verdadeiro ou falso.`
				};
	}

	if (field.kind === 'date') {
		if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
			return {
				error: `O campo "${field.label}" deve ser uma data válida.`
			};
		}
		const date = new Date(`${value}T00:00:00.000Z`);
		return !Number.isNaN(date.getTime()) &&
			date.toISOString().slice(0, 10) === value
			? { value }
			: { error: `O campo "${field.label}" deve ser uma data válida.` };
	}

	const parsed = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(parsed)) {
		return { error: `O campo "${field.label}" deve ser numérico.` };
	}
	if (field.kind === 'integer' && !Number.isInteger(parsed)) {
		return {
			error: `O campo "${field.label}" deve ser um número inteiro.`
		};
	}
	if (field.min !== undefined && parsed < field.min) {
		return {
			error: `O campo "${field.label}" deve ser no mínimo ${field.min}.`
		};
	}
	if (field.max !== undefined && parsed > field.max) {
		return {
			error: `O campo "${field.label}" deve ser no máximo ${field.max}.`
		};
	}
	return { value: parsed };
}

function validate(entity, input) {
	if (!isObject(input)) return 'O corpo da requisição deve ser um objeto.';
	const normalizedInput =
		entity === 'gasto-previsto' && input.mensal === false
			? {
					...input,
					valor_fixo: false,
					parcelas_totais: 1,
					valor_parcela: null
				}
			: input;
	const values = {};
	for (const field of entityDefinitions[entity].fields) {
		if (field.form === false) {
			values[field.name] = null;
			continue;
		}
		const required =
			field.required ||
			(field.requiredWhen &&
				normalizedInput[field.requiredWhen.field] ===
					field.requiredWhen.value);
		const parsed = parseField(
			field,
			normalizedInput[field.name],
			required
		);
		if ('error' in parsed) return parsed.error;
		values[field.name] = parsed.value;
	}

	if (entity === 'renda') {
		values.valor_restante = values.valor_recebido;
	}

	if (entity === 'gasto-previsto') {
		const parcelas = values.mensal ? values.parcelas_totais : 1;
		values.valor_fixo = values.mensal && values.valor_fixo;
		values.parcelas_totais = parcelas;
		if (values.valor_fixo) {
			values.valor_total = values.valor_parcela * parcelas;
		} else {
			values.valor_parcela = values.valor_total / parcelas;
		}
		values.valor_pendente = values.valor_total;
		values.parcelas_pendentes = parcelas;
	}

	return values;
}

function internalError(message, error) {
	console.error(message, error);
	return NextResponse.json({ error: message }, { status: 500 });
}

function parseId(value) {
	const id = Number(value);
	return Number.isInteger(id) && id > 0 ? id : null;
}

export function createCollectionHandlers(entity, entityService = service) {
	return {
		async GET() {
			try {
				return NextResponse.json(await entityService.list(entity));
			} catch (error) {
				return internalError(
					'Não foi possível carregar os registros.',
					error
				);
			}
		},
		async POST(request) {
			try {
				let body;
				try {
					body = await request.json();
				} catch {
					return NextResponse.json(
						{
							error: 'O corpo da requisição não contém JSON válido.'
						},
						{ status: 400 }
					);
				}
				const values = validate(entity, body);
				if (typeof values === 'string')
					return NextResponse.json(
						{ error: values },
						{ status: 400 }
					);
				return NextResponse.json(
					await entityService.create(entity, values),
					{ status: 200 }
				);
			} catch (error) {
				return internalError(
					'Não foi possível criar o registro.',
					error
				);
			}
		}
	};
}

export function createItemHandlers(entity, entityService = service) {
	return {
		async GET(_request, context) {
			const id = parseId(context.params.id);
			if (!id)
				return NextResponse.json(
					{ error: 'Identificador inválido.' },
					{ status: 400 }
				);
			try {
				const record = await entityService.get(entity, id);
				return record
					? NextResponse.json(record)
					: NextResponse.json(
							{ error: 'Registro não encontrado.' },
							{ status: 404 }
						);
			} catch (error) {
				return internalError(
					'Não foi possível carregar o registro.',
					error
				);
			}
		},
		async PUT(request, context) {
			const id = parseId(context.params.id);
			if (!id)
				return NextResponse.json(
					{ error: 'Identificador inválido.' },
					{ status: 400 }
				);
			try {
				let body;
				try {
					body = await request.json();
				} catch {
					return NextResponse.json(
						{
							error: 'O corpo da requisição não contém JSON válido.'
						},
						{ status: 400 }
					);
				}
				const values = validate(entity, body);
				if (typeof values === 'string')
					return NextResponse.json(
						{ error: values },
						{ status: 400 }
					);
				const record = await entityService.update(entity, id, values);
				return record
					? NextResponse.json(record)
					: NextResponse.json(
							{ error: 'Registro não encontrado.' },
							{ status: 404 }
						);
			} catch (error) {
				return internalError(
					'Não foi possível atualizar o registro.',
					error
				);
			}
		},
		async DELETE(_request, context) {
			const id = parseId(context.params.id);
			if (!id)
				return NextResponse.json(
					{ error: 'Identificador inválido.' },
					{ status: 400 }
				);
			try {
				const deleted = await entityService.delete(entity, id);
				return deleted
					? new Response(null, { status: 204 })
					: NextResponse.json(
							{ error: 'Registro não encontrado.' },
							{ status: 404 }
						);
			} catch (error) {
				return internalError(
					'Não foi possível excluir o registro.',
					error
				);
			}
		}
	};
}
