import type { INodeProperties } from 'n8n-workflow';
import { operationRouting } from '../../shared/routing';
import { chartToRows, dateRangeFields, flattenStats, statsOutputField } from '../../shared/stats';

const show = (operation: string[]) => ({ resource: ['report'], operation });

export const reportOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['report'] } },
	options: [
		{
			name: 'Get Chart Stats',
			value: 'getChartStats',
			action: 'Get daily affiliate program stats',
			description:
				'Count new referrals, visits and affiliates per day over a date range (the dashboard chart)',
			routing: operationRouting({
				method: 'GET',
				path: '/reports/dashboard-chart-stats',
				postReceive: [chartToRows],
			}),
		},
		{
			name: 'Get Stats',
			value: 'getStats',
			action: 'Get affiliate program stats',
			description:
				'Get the dashboard totals: amounts paid and unpaid, active and pending affiliates, visits, referrals and conversion rate',
			routing: operationRouting({
				method: 'GET',
				path: '/reports/dashboard-stats',
				postReceive: [flattenStats],
			}),
		},
	],
	default: 'getStats',
};

export const reportFields: INodeProperties[] = [
	...dateRangeFields(show(['getChartStats'])),
	statsOutputField(show(['getChartStats', 'getStats'])),
];
