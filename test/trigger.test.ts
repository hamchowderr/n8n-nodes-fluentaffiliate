import type { IDataObject, INode, IPollFunctions } from 'n8n-workflow';
import { describe, expect, it, vi } from 'vitest';
import {
	FluentaffiliateTrigger,
	newestId,
} from '../nodes/FluentaffiliateTrigger/FluentaffiliateTrigger.node';

const node: INode = {
	id: 'node-1',
	name: 'FluentAffiliate Trigger',
	type: 'n8n-nodes-fluentaffiliate.fluentaffiliateTrigger',
	typeVersion: 1,
	position: [0, 0],
	parameters: {},
};

const ids = (...list: number[]) => list.map((id) => ({ id }));

function poller(
	mode: 'manual' | 'trigger',
	staticData: IDataObject,
	pages: IDataObject[][],
	event = 'newReferral',
) {
	const key = {
		newAffiliate: 'affiliates',
		newPayout: 'payouts',
		newReferral: 'referrals',
		newVisit: 'visits',
	}[event] as string;
	const request = vi.fn();
	for (const data of pages) {
		request.mockResolvedValueOnce({ statusCode: 200, body: { [key]: { data } } });
	}
	const partial: Partial<IPollFunctions> = {
		getNode: () => node,
		getMode: () => mode,
		getNodeParameter: ((name: string) =>
			name === 'event' ? event : undefined) as IPollFunctions['getNodeParameter'],
		getWorkflowStaticData: () => staticData,
		getCredentials: (async () => ({
			url: 'https://example.com',
			username: 'u',
			password: 'p',
		})) as unknown as IPollFunctions['getCredentials'],
		helpers: {
			httpRequestWithAuthentication: request,
			returnJsonArray: (data: IDataObject[]) => data.map((json) => ({ json })),
		} as unknown as IPollFunctions['helpers'],
	};
	return { ctx: partial as IPollFunctions, request };
}

const trigger = new FluentaffiliateTrigger();

describe('newestId', () => {
	it('returns the highest id, or the cursor when nothing is newer', () => {
		expect(newestId(ids(3, 9, 4))).toBe(9);
		expect(newestId([], 7)).toBe(7);
		expect(newestId(ids(2), 7)).toBe(7);
	});
});

describe('poll', () => {
	it('manual mode returns the newest record and leaves the cursor alone', async () => {
		const staticData: IDataObject = {};
		const { ctx, request } = poller('manual', staticData, [ids(12)]);
		const result = await trigger.poll.call(ctx);
		expect(result).toEqual([[{ json: { id: 12 } }]]);
		expect(staticData).toEqual({});
		const qs = request.mock.calls[0][1].qs;
		expect(qs).toMatchObject({ order_by: 'id', order_type: 'DESC', per_page: 1 });
	});

	it('first poll sets the cursor and emits nothing', async () => {
		const staticData: IDataObject = {};
		const { ctx } = poller('trigger', staticData, [ids(8)]);
		expect(await trigger.poll.call(ctx)).toBeNull();
		expect(staticData.newReferral).toBe(8);
	});

	it('first poll on an empty list starts at 0', async () => {
		const staticData: IDataObject = {};
		const { ctx } = poller('trigger', staticData, [[]], 'newPayout');
		expect(await trigger.poll.call(ctx)).toBeNull();
		expect(staticData.newPayout).toBe(0);
	});

	it('emits only records newer than the cursor, oldest first', async () => {
		const staticData: IDataObject = { newReferral: 5 };
		const { ctx } = poller('trigger', staticData, [ids(8, 7, 6, 5, 4)]);
		const result = await trigger.poll.call(ctx);
		expect(result?.[0].map((item) => item.json.id)).toEqual([6, 7, 8]);
		expect(staticData.newReferral).toBe(8);
	});

	it('returns null when nothing is new', async () => {
		const staticData: IDataObject = { newVisit: 3 };
		const { ctx } = poller('trigger', staticData, [ids(3, 2, 1)], 'newVisit');
		expect(await trigger.poll.call(ctx)).toBeNull();
		expect(staticData.newVisit).toBe(3);
	});

	it('reads further pages while every record on a page is new', async () => {
		const staticData: IDataObject = { newAffiliate: 0 };
		const first = Array.from({ length: 50 }, (_, i) => ({ id: 60 - i }));
		const { ctx, request } = poller('trigger', staticData, [first, ids(10, 9)], 'newAffiliate');
		const result = await trigger.poll.call(ctx);
		expect(request).toHaveBeenCalledTimes(2);
		expect(result?.[0]).toHaveLength(52);
		expect(result?.[0][0].json.id).toBe(9);
		expect(staticData.newAffiliate).toBe(60);
	});
});
