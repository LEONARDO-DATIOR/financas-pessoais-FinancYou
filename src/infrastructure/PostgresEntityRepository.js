import { entityDefinitions } from "@/domain/entities/definitions";
import { database } from "@/infrastructure/database";

export class PostgresEntityRepository {
  async findAll(entity) {
    const table = entityDefinitions[entity].table;
    const result = await database.query(`SELECT * FROM ${table} ORDER BY id DESC`);
    return result.rows;
  }

  async findById(entity, id) {
    const table = entityDefinitions[entity].table;
    const result = await database.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
    return result.rows[0] ?? null;
  }

  async create(entity, values) {
    const definition = entityDefinitions[entity];
    const fields = definition.fields.map(({ name }) => name);
    const placeholders = fields.map((_, index) => `$${index + 1}`);
    const result = await database.query(
      `INSERT INTO ${definition.table} (${fields.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING *`,
      fields.map((field) => values[field])
    );
    return result.rows[0];
  }

  async update(entity, id, values) {
    const definition = entityDefinitions[entity];
    const fields = definition.fields.map(({ name }) => name);
    const assignments = fields.map((field, index) => `${field} = $${index + 1}`);
    const result = await database.query(
      `UPDATE ${definition.table} SET ${assignments.join(", ")} WHERE id = $${fields.length + 1} RETURNING *`,
      [...fields.map((field) => values[field]), id]
    );
    return result.rows[0] ?? null;
  }

  async delete(entity, id) {
    const table = entityDefinitions[entity].table;
    const result = await database.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}
