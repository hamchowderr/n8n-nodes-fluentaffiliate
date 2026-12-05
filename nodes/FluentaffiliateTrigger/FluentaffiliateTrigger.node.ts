import {
	NodeConnectionTypes,
	type IDataObject,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
} from 'n8n-workflow';
import { fluentApiRequest, getPath } from '../Fluentaffiliate/shared/transport';

/**
 * Polling trigger. FluentAffiliate has no outgoing webhooks, so each event is
 * a list endpoint sorted by `id`, newest first. Record IDs only grow, so the
 * cursor is the newest ID seen.
 */
interface PollEvent {
	endpoint: string;
	dataPath: string;
}

const EVENTS: Record<string, PollEvent> = {
	newAffiliate: { endpoint: '/affiliates', dataPath: 'affiliates.data' },
	newPayout: { endpoint: '/payouts', dataPath: 'payouts.data' },
	newReferral: { endpoint: '/referrals', dataPath: 'referrals.data' },
	newVisit: { endpoint: '/visits', dataPath: 'visits.data' },
};

const PAGE_SIZE = 50;
const MAX_PAGES = 20;

const idOf = (record: IDataObject) => Number(record.id ?? 0);

/** The newest ID in `records`, or `cursor` when none is newer. */
export function newestId(records: IDataObject[], cursor = 0): number {
	return records.reduce((max, record) => Math.max(max, idOf(record)), cursor);
}

export class FluentaffiliateTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FluentAffiliate Trigger',
		name: 'fluentaffiliateTrigger',
		icon: {
			light: 'file:../../icons/fluentaffiliate.svg',
			dark: 'file:../../icons/fluentaffiliate.dark.svg',
		},
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description:
			'Starts the workflow when an affiliate signs up or is added, a referral or visit is recorded, or a payout is made',
		defaults: {
			name: 'FluentAffiliate Trigger',
		},
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'fluentaffiliateApi', required: true }],
		properties: [
			{
				displayName: 'Trigger On',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'New Affiliate',
						value: 'newAffiliate',
						description: 'Someone registers as an affiliate or is added as one',
					},
					{
						name: 'New Payout',
						value: 'newPayout',
						description: 'A payout batch is created',
					},
					{
						name: 'New Referral',
						value: 'newReferral',
						description: 'A referral is recorded for an affiliate',
					},
					{
						name: 'New Visit',
						value: 'newVisit',
						description: 'Someone visits the site through an affiliate link',
					},
				],
				default: 'newReferral',
				required: true,
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const eventName = this.getNodeParameter('event') as string;
		const event = EVENTS[eventName];
		const staticData = this.getWorkflowStaticData('node');
		const cursor = staticData[eventName] as number | undefined;

		const fetchPage = async (page: number, perPage: number) => {
			const response = await fluentApiRequest.call(this, 'GET', event.endpoint, {
				order_by: 'id',
				order_type: 'DESC',
				page,
				per_page: perPage,
			});
			const records = getPath(response, event.dataPath);
			return Array.isArray(records) ? (records as IDataObject[]) : [];
		};

		// Manual test: show the newest record, without touching the cursor.
		if (this.getMode() === 'manual') {
			const [newest] = await fetchPage(1, 1);
			return newest ? [this.helpers.returnJsonArray([newest])] : null;
		}
		// First poll after activation: start after the newest record.
		if (cursor === undefined) {
			staticData[eventName] = newestId(await fetchPage(1, 1));
			return null;
		}

		const fresh: IDataObject[] = [];
		for (let page = 1; page <= MAX_PAGES; page++) {
			const records = await fetchPage(page, PAGE_SIZE);
			const newer = records.filter((record) => idOf(record) > cursor);
			fresh.push(...newer);
			if (records.length < PAGE_SIZE || newer.length < records.length) break;
		}
		if (fresh.length === 0) return null;

		staticData[eventName] = newestId(fresh, cursor);
		// Oldest first, so the workflow handles them in the order they happened.
		fresh.sort((a, b) => idOf(a) - idOf(b));
		return [this.helpers.returnJsonArray(fresh)];
	}
}
