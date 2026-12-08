import type { CollectionMove } from '../shared/versioning';

/**
 * Version 1.1: the optional parameters n8n's review (2026-12-08) asked to move
 * into collections, plus the same pattern found elsewhere in the node.
 */
export const COLLECTION_MOVES: CollectionMove[] = [
	{
		resource: 'affiliate',
		operations: ['create'],
		fields: ['paymentEmail'],
		collection: { name: 'additionalFields' },
	},
	{
		resource: 'affiliate',
		operations: ['update'],
		fields: ['paymentEmail'],
		collection: { name: 'updateFields' },
	},
	{
		resource: 'affiliate',
		operations: ['getCrmOptions'],
		fields: ['crmOptionSearch'],
		collection: { name: 'crmOptionFilters', displayName: 'Filters', placeholder: 'Add Filter' },
	},
	{
		resource: 'affiliate',
		operations: ['getChartStats'],
		fields: ['startDate', 'endDate'],
		collection: { name: 'chartOptions' },
	},
	{
		resource: 'feature',
		operations: ['update'],
		fields: ['featureSettings'],
		collection: {
			name: 'featureUpdateFields',
			displayName: 'Update Fields',
			placeholder: 'Add Field',
		},
	},
	{
		resource: 'integration',
		operations: ['getProductOptions'],
		fields: ['productOptionSearch'],
		collection: { name: 'productOptionFilters', displayName: 'Filters', placeholder: 'Add Filter' },
	},
	{
		resource: 'lookup',
		operations: ['searchAffiliates'],
		fields: ['lookupSearch'],
		collection: {
			name: 'affiliateLookupFilters',
			displayName: 'Filters',
			placeholder: 'Add Filter',
		},
	},
	{
		resource: 'lookup',
		operations: ['searchUsers'],
		fields: ['lookupSearch', 'excludeAffiliates'],
		collection: { name: 'userLookupFilters', displayName: 'Filters', placeholder: 'Add Filter' },
	},
	{
		resource: 'migration',
		operations: ['start'],
		fields: ['resetMigration'],
		collection: { name: 'migrationOptions' },
	},
	{
		resource: 'page',
		operations: ['getAll'],
		fields: ['pageSearch'],
		collection: { name: 'pageFilters', displayName: 'Filters', placeholder: 'Add Filter' },
	},
	{
		resource: 'portal',
		operations: ['updateSettings'],
		fields: ['portalPaymentEmail', 'portalBankDetails'],
		collection: {
			name: 'portalUpdateFields',
			displayName: 'Update Fields',
			placeholder: 'Add Field',
		},
	},
	{
		resource: 'payout',
		operations: ['getReferrals'],
		fields: ['affiliateId'],
		collection: {
			name: 'payoutReferralFilters',
			displayName: 'Filters',
			placeholder: 'Add Filter',
		},
	},
	{
		resource: 'referral',
		operations: ['create'],
		fields: ['description'],
		collection: { name: 'additionalFields' },
	},
	{
		resource: 'referral',
		operations: ['update'],
		fields: ['description'],
		collection: {
			name: 'referralUpdateFields',
			displayName: 'Update Fields',
			placeholder: 'Add Field',
		},
	},
	{
		resource: 'report',
		operations: ['getChartStats'],
		fields: ['startDate', 'endDate'],
		collection: { name: 'chartOptions' },
	},
	{
		resource: 'setting',
		operations: ['enableMcpHub'],
		fields: ['mcpHubTarget'],
		collection: { name: 'mcpHubOptions' },
	},
];

/** Lists returned whole by the API that get 'Return All' + 'Limit' from version 1.1. */
export const WHOLE_LIST_LIMITS: Array<[string, string[]]> = [
	['affiliate', ['export', 'getCrmOptions']],
	['emailNotification', ['getAll']],
	['feature', ['getAll']],
	['integration', ['getAll', 'getProductOptions']],
	['lookup', ['searchAffiliates', 'searchUsers']],
	['page', ['getAll']],
	['payoutTransaction', ['export']],
	['referral', ['export']],
	['visit', ['export']],
];
