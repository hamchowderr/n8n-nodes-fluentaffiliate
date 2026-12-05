import type {
	IDataObject,
	IExecuteSingleFunctions,
	INodeExecutionData,
	INodeProperties,
	PostReceiveAction,
} from 'n8n-workflow';
import { operationRouting } from '../../shared/routing';

const show = (operation: string[]) => ({ resource: ['report'], operation });

/**
 * Simplified Get Stats: each stat card (`{ title, amount, is_currency, icon }`)
 * becomes its amount, so `{ total_paid: { amount: 17 } }` reads `{ total_paid: 17 }`.
 * The recent-record lists are left out. Raw returns the response as sent.
 */
export const flattenStats: PostReceiveAction = async function (
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	if (this.getNodeParameter('output', 'simplified') === 'raw') return items;
	const stats = (items[0]?.json.stats ?? {}) as IDataObject;
	const json: IDataObject = {};
	for (const [key, card] of Object.entries(stats)) {
		const value = (card as IDataObject)?.amount;
		json[key] = typeof value === 'string' && /^-?[0-9.]+$/.test(value) ? Number(value) : value;
	}
	return [{ json }];
};

/**
 * Simplified Get Chart Stats: one item per day, `{ date, referrals, visits,
 * affiliates }`, from the chart's `xAxisData` and `series`.
 */
export const chartToRows: PostReceiveAction = async function (
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	if (this.getNodeParameter('output', 'simplified') === 'raw') return items;
	const body = items[0]?.json ?? {};
	const dates = Array.isArray(body.xAxisData) ? (body.xAxisData as string[]) : [];
	const series = Array.isArray(body.series) ? (body.series as IDataObject[]) : [];
	return dates.map((date, index) => {
		const json: IDataObject = { date };
		for (const line of series) {
			const points = Array.isArray(line.data) ? (line.data as unknown[]) : [];
			json[String(line.name).toLowerCase()] = points[index] ?? 0;
		}
		return { json };
	});
};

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
	{
		displayName: 'Start Date',
		name: 'startDate',
		description: 'The first day to count, as YYYY-MM-DD. Leave empty for 30 days ago.',
		type: 'string',
		default: '',
		placeholder: 'e.g. 2026-11-01',
		displayOptions: { show: show(['getChartStats']) },
		routing: { send: { type: 'query', property: 'start_date', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'End Date',
		name: 'endDate',
		description: 'The last day to count, as YYYY-MM-DD. Leave empty for today.',
		type: 'string',
		default: '',
		placeholder: 'e.g. 2026-11-30',
		displayOptions: { show: show(['getChartStats']) },
		routing: { send: { type: 'query', property: 'end_date', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		description: 'How to shape the result. Simplified suits an AI agent or a spreadsheet.',
		displayOptions: { show: show(['getChartStats', 'getStats']) },
		default: 'simplified',
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return the response as FluentAffiliate sends it',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description:
					'Get Stats: one item with each total as a number. Get Chart Stats: one item per day.',
			},
		],
	},
];
