import type { IN8nHttpFullResponse, INodeExecutionData } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { chartToRows, flattenStats } from '../nodes/Fluentaffiliate/resources/report';
import { context } from './helpers';

const response = { statusCode: 200, headers: {}, body: {} } as IN8nHttpFullResponse;
const items = (json: object): INodeExecutionData[] => [{ json: json as INodeExecutionData['json'] }];

// Shapes seen live on nodes-lab, FluentAffiliate 1.8.0, 2026-12-05.
const stats = {
	stats: {
		total_paid: { title: 'Total Paid', amount: 0, is_currency: true, icon: 'MoneyPaid' },
		total_unpaid: { title: 'Total Unpaid', amount: '104.5', is_currency: true },
		conversion_rate: { title: 'Conversion Rate', amount: '200.00%', is_currency: false },
	},
	recent_referrals: [{ id: 1 }],
};
const chart = {
	xAxisData: ['2026-12-04', '2026-12-05'],
	series: [
		{ name: 'Referrals', data: [0, 6] },
		{ name: 'Visits', data: [0, 3] },
	],
};

describe('Report output', () => {
	it('Simplified Get Stats turns each stat card into its amount', async () => {
		const { ctx } = context({ output: 'simplified' });
		const out = await flattenStats.call(ctx, items(stats), response);
		expect(out).toEqual([
			{ json: { total_paid: 0, total_unpaid: 104.5, conversion_rate: '200.00%' } },
		]);
	});

	it('Raw Get Stats returns the response as sent', async () => {
		const { ctx } = context({ output: 'raw' });
		const out = await flattenStats.call(ctx, items(stats), response);
		expect(out[0].json).toEqual(stats);
	});

	it('Simplified Get Chart Stats returns one item per day', async () => {
		const { ctx } = context({ output: 'simplified' });
		const out = await chartToRows.call(ctx, items(chart), response);
		expect(out.map((item) => item.json)).toEqual([
			{ date: '2026-12-04', referrals: 0, visits: 0 },
			{ date: '2026-12-05', referrals: 6, visits: 3 },
		]);
	});
});
