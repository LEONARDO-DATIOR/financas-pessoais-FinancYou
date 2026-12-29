import { EntityService } from '@financyou/backend/application/EntityService';
import {
	PostgresEntityRepository
} from '@financyou/backend/infrastructure/PostgresEntityRepository';

export const entityService = new EntityService(
	new PostgresEntityRepository()
);
