import type {
	IDataObject,
	IDisplayOptions,
	IExecuteSingleFunctions,
	INodeExecutionData,
	INodeProperties,
	PostReceiveAction,
} from 'n8n-workflow';

/**
 * Output shaping for FluentAffiliate's dashboard routes (Report and the
 * per-affiliate stats), which return UI cards and chart series, not records.
 */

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

/** 'Start Date' and 'End Date' (YYYY-MM-DD) for the chart routes; empty means FluentAffiliate's default, the last 30 days. */
export function dateRangeFields(show: NonNullable<IDisplayOptions['show']>): INodeProperties[] {
	return [
		{
			displayName: 'Start Date',
			name: 'startDate',
			description: 'The first day to count, as YYYY-MM-DD. Leave empty for 30 days ago.',
			type: 'string',
			default: '',
			placeholder: 'e.g. 2026-11-01',
			displayOptions: { show },
			routing: {
				send: { type: 'query', property: 'start_date', value: '={{ $value || undefined }}' },
			},
		},
		{
			displayName: 'End Date',
			name: 'endDate',
			description: 'The last day to count, as YYYY-MM-DD. Leave empty for today.',
			type: 'string',
			default: '',
			placeholder: 'e.g. 2026-11-30',
			displayOptions: { show },
			routing: {
				send: { type: 'query', property: 'end_date', value: '={{ $value || undefined }}' },
			},
		},
	];
}

/** The 'Output' parameter for stats and charts: Simplified (numbers, one item per day) or Raw. */
export function statsOutputField(show: NonNullable<IDisplayOptions['show']>): INodeProperties {
	return {
		displayName: 'Output',
		name: 'output',
		type: 'options',
		description: 'How to shape the result. Simplified suits an AI agent or a spreadsheet.',
		displayOptions: { show },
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
				description: 'Stats: one item with each total as a number. Charts: one item per day.',
			},
		],
	};
}
