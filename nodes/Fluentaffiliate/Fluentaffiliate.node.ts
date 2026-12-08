import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { listSearch } from './listSearch';
import { COLLECTION_MOVES, WHOLE_LIST_LIMITS } from './resources/version1_1';
import { moveToCollections, wholeListLimitFields } from './shared/versioning';
import {
	affiliateFields,
	affiliateListOutputFields,
	affiliateOperations,
} from './resources/affiliate';
import {
	emailNotificationFields,
	emailNotificationOperations,
} from './resources/emailNotification';
import { featureFields, featureOperations } from './resources/feature';
import { integrationFields, integrationOperations } from './resources/integration';
import { lookupFields, lookupOperations } from './resources/lookup';
import { migrationFields, migrationOperations } from './resources/migration';
import { pageFields, pageOperations } from './resources/page';
import { payoutFields, payoutOperations } from './resources/payout';
import {
	payoutTransactionFields,
	payoutTransactionOperations,
} from './resources/payoutTransaction';
import { portalFields, portalOperations } from './resources/portal';
import { referralFields, referralOperations } from './resources/referral';
import { reportFields, reportOperations } from './resources/report';
import { settingFields, settingOperations } from './resources/setting';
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
		version: [1, 1.1],
		defaultVersion: 1.1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Manage affiliates, referrals, payouts and settings, and read visits and reports in FluentAffiliate',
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
		properties: moveToCollections(
			[
				{
					displayName: 'Resource',
					name: 'resource',
					type: 'options',
					noDataExpression: true,
					options: [
						{ name: 'Affiliate', value: 'affiliate' },
						{ name: 'Email Notification', value: 'emailNotification' },
						{ name: 'Feature', value: 'feature' },
						{ name: 'Integration', value: 'integration' },
						{ name: 'Lookup', value: 'lookup' },
						{ name: 'Migration', value: 'migration' },
						{ name: 'My Affiliate Account', value: 'portal' },
						{ name: 'Page', value: 'page' },
						{ name: 'Payout', value: 'payout' },
						{ name: 'Payout Transaction', value: 'payoutTransaction' },
						{ name: 'Referral', value: 'referral' },
						{ name: 'Report', value: 'report' },
						{ name: 'Setting', value: 'setting' },
						{ name: 'Visit', value: 'visit' },
					],
					default: 'affiliate',
				},
				affiliateOperations,
				...affiliateFields,
				...affiliateListOutputFields,
				emailNotificationOperations,
				...emailNotificationFields,
				featureOperations,
				...featureFields,
				integrationOperations,
				...integrationFields,
				lookupOperations,
				...lookupFields,
				migrationOperations,
				...migrationFields,
				pageOperations,
				...pageFields,
				portalOperations,
				...portalFields,
				payoutOperations,
				...payoutFields,
				payoutTransactionOperations,
				...payoutTransactionFields,
				referralOperations,
				...referralFields,
				reportOperations,
				...reportFields,
				settingOperations,
				...settingFields,
				visitOperations,
				...visitFields,
				...WHOLE_LIST_LIMITS.flatMap(([resource, operations]) =>
					wholeListLimitFields(resource, operations),
				),
			],
			COLLECTION_MOVES,
		),
	};

	methods = { listSearch };
}
