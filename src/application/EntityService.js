export class EntityService {
  constructor(repository) {
    this.repository = repository;
  }

  list(entity) {
    return this.repository.findAll(entity);
  }

  get(entity, id) {
    return this.repository.findById(entity, id);
  }

  create(entity, values) {
    return this.repository.create(entity, values);
  }

  update(entity, id, values) {
    return this.repository.update(entity, id, values);
  }

  delete(entity, id) {
    return this.repository.delete(entity, id);
  }
}
