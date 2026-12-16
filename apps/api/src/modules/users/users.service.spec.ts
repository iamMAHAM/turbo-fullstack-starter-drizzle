import { E } from '@app/schemas';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BusinessError } from '../../common/errors/business-error.js';
import { UsersService } from './users.service.js';

const returning = vi.fn();
const set = vi.fn(() => ({ where: vi.fn(() => ({ returning })) }));
const dbMock = {
	query: { users: { findFirst: vi.fn(), findMany: vi.fn() } },
	$count: vi.fn(),
	transaction: vi.fn(),
	update: vi.fn(() => ({ set })),
};

describe('UsersService', () => {
	let users: UsersService;

	beforeEach(async () => {
		vi.clearAllMocks();
		dbMock.transaction.mockImplementation((fn) => fn(dbMock));
		const moduleRef = await Test.createTestingModule({
			providers: [UsersService],
		})
			.useMocker((token) => (token === getDrizzleToken() ? dbMock : undefined))
			.compile();
		users = moduleRef.get(UsersService);
	});

	// Fails if emitDecoratorMetadata is missing: Nest would inject `undefined`.
	// See the `tsx` note in the README.
	it('receives the Drizzle database through constructor injection', () => {
		expect(users).toBeInstanceOf(UsersService);
		expect(Reflect.get(users, 'db')).toBe(dbMock);
	});

	it('returns the user when it exists', async () => {
		dbMock.query.users.findFirst.mockResolvedValue({
			id: 'u1',
			email: 'a@b.c',
		});
		await expect(users.findSelf('u1')).resolves.toEqual({
			id: 'u1',
			email: 'a@b.c',
		});
	});

	it('never selects the email of another user', async () => {
		dbMock.query.users.findFirst.mockResolvedValue({ id: 'u2' });
		await users.findPublicById('u2');
		expect(dbMock.query.users.findFirst).toHaveBeenCalledWith(
			expect.objectContaining({
				columns: expect.not.objectContaining({ email: true }),
			}),
		);
	});

	it('always sets updatedAt so an empty patch is a valid UPDATE', async () => {
		returning.mockResolvedValue([{ id: 'u1' }]);
		await users.update('u1', {});
		expect(set).toHaveBeenCalledWith({ updatedAt: expect.any(Date) });
	});

	it('throws a 404 BusinessError carrying the id for interpolation', async () => {
		dbMock.query.users.findFirst.mockResolvedValue(undefined);
		const error = await users.findPublicById('missing').catch((e) => e);
		expect(error).toBeInstanceOf(BusinessError);
		expect(error.code).toBe(E.USER_NOT_FOUND);
		expect(error.httpStatus).toBe(404);
		expect(error.interpolation).toEqual({ id: 'missing' });
	});

	it('paginates with the requested window', async () => {
		dbMock.query.users.findMany.mockResolvedValue([{ id: 'u1' }]);
		dbMock.$count.mockResolvedValue(42);
		const result = await users.list({ page: 2, perPage: 20 });
		expect(result.meta).toEqual({
			page: 2,
			perPage: 20,
			total: 42,
			totalPages: 3,
		});
		expect(dbMock.query.users.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ limit: 20, offset: 20 }),
		);
	});

	it('throws USER_NOT_FOUND when updating a missing user', async () => {
		returning.mockResolvedValue([]);
		const error = await users.update('gone', { name: 'X' }).catch((e) => e);
		expect(error).toBeInstanceOf(BusinessError);
		expect(error.code).toBe(E.USER_NOT_FOUND);
		expect(error.httpStatus).toBe(404);
		expect(error.interpolation).toEqual({ id: 'gone' });
	});
});
