import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { listSearch } from './listSearch';
import {
	affiliateFields,
	affiliateListOutputFields,
	affiliateOperations,
} from './resources/affiliate';
import { referralFields, referralOperations } from './resources/referral';
import { reportFields, reportOperations } from './resources/report';
import { visitFields, visitOperations } from './resources/visit';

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
		description: 'Manage affiliates and referrals, read visits and affiliate program reports in FluentAffiliate',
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
					{ name: 'Referral', value: 'referral' },
					{ name: 'Report', value: 'report' },
					{ name: 'Visit', value: 'visit' },
				],
				default: 'affiliate',
			},
			affiliateOperations,
			...affiliateFields,
			...affiliateListOutputFields,
			referralOperations,
			...referralFields,
			reportOperations,
			...reportFields,
			visitOperations,
			...visitFields,
		],
	};

	methods = { listSearch };
}
