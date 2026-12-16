import type { ListUsersQuery, UpdateMe } from '@app/schemas';
import { E } from '@app/schemas';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, ilike } from 'drizzle-orm';
import { BusinessError } from '../../common/errors/business-error.js';
import { paginate } from '../../common/http/paginate.js';
import { containsPattern } from '../../common/sql/like-pattern.js';
import type { Database } from '../../db/database.js';
import { users } from '../../db/schema/index.js';

const PUBLIC_COLUMNS = {
	id: true,
	name: true,
	image: true,
	createdAt: true,
} as const;

const SELF_COLUMNS = {
	...PUBLIC_COLUMNS,
	email: true,
	emailVerified: true,
} as const;

@Injectable()
export class UsersService {
	constructor(@InjectDrizzle() private readonly db: Database) {}

	async list(query: ListUsersQuery) {
		const pattern = query.search ? containsPattern(query.search) : undefined;

		// Repeatable read so the page and the total share one snapshot (at the
		// default read committed, each statement would take its own). The queries
		// run sequentially: a pg client cannot run two at once.
		const [items, total] = await this.db.transaction(
			async (tx) => {
				const rows = await tx.query.users.findMany({
					where: pattern ? { name: { ilike: pattern } } : {},
					columns: PUBLIC_COLUMNS,
					orderBy: { createdAt: 'desc' },
					limit: query.perPage,
					offset: (query.page - 1) * query.perPage,
				});
				const count = await tx.$count(
					users,
					pattern ? ilike(users.name, pattern) : undefined,
				);
				return [rows, count] as const;
			},
			{ isolationLevel: 'repeatable read', accessMode: 'read only' },
		);

		return paginate(items, total, query);
	}

	findPublicById(id: string) {
		return this.findOrThrow(id, PUBLIC_COLUMNS);
	}

	findSelf(id: string) {
		return this.findOrThrow(id, SELF_COLUMNS);
	}

	async update(id: string, input: UpdateMe) {
		const [updated] = await this.db
			.update(users)
			.set({ ...input, updatedAt: new Date() })
			.where(eq(users.id, id))
			.returning({
				id: users.id,
				name: users.name,
				image: users.image,
				createdAt: users.createdAt,
				email: users.email,
				emailVerified: users.emailVerified,
			});
		if (!updated) {
			throw BusinessError.notFound(E.USER_NOT_FOUND, { interpolation: { id } });
		}
		return updated;
	}

	private async findOrThrow<
		C extends typeof SELF_COLUMNS | typeof PUBLIC_COLUMNS,
	>(id: string, columns: C) {
		const found = await this.db.query.users.findFirst({
			where: { id },
			columns,
		});
		if (!found) {
			throw BusinessError.notFound(E.USER_NOT_FOUND, { interpolation: { id } });
		}
		return found;
	}
}
