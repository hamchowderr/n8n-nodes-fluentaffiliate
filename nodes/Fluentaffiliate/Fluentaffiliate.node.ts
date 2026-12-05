import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { listSearch } from './listSearch';
import {
	affiliateFields,
	affiliateListOutputFields,
	affiliateOperations,
} from './resources/affiliate';
import { reportFields, reportOperations } from './resources/report';

export class Fluentaffiliate implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FluentAffiliate',
		name: 'fluentaffiliate',
		icon: {
			light: 'file:../../icons/fluentaffiliate.svg',
			dark: 'file:../../icons/fluentaffiliate.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Manage affiliates and read affiliate program reports in FluentAffiliate',
		defaults: {
			name: 'FluentAffiliate',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'fluentaffiliateApi', required: true }],
		requestDefaults: {
			// The credential turns these relative paths into the site's REST URL.
			ignoreHttpStatusErrors: true,
			returnFullResponse: true,
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Affiliate', value: 'affiliate' },
					{ name: 'Report', value: 'report' },
				],
				default: 'affiliate',
			},
			affiliateOperations,
			...affiliateFields,
			...affiliateListOutputFields,
			reportOperations,
			...reportFields,
		],
	};

	methods = { listSearch };
}
