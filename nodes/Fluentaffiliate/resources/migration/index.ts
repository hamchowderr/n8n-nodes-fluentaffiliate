import type { INodeProperties } from 'n8n-workflow';
import { operationRouting, YES_NO } from '../../shared/routing';

/**
 * Imports from other affiliate plugins (`/settings/migrations*`), and the
 * wipe that clears FluentAffiliate's data before an import.
 */
const show = (operation: string[]) => ({ resource: ['migration'], operation });

export const migrationOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['migration'] } },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many migrations',
			description:
				'List the affiliate plugins on the site FluentAffiliate can import from, and how many records FluentAffiliate has now',
			routing: operationRouting({ method: 'GET', path: '/settings/migrations' }),
		},
		{
			name: 'Get Statistics',
			value: 'getStatistics',
			action: 'Get migration statistics',
			description: 'Compare how many records the other plugin has with how many FluentAffiliate has',
			routing: operationRouting({
				method: 'GET',
				path: '/settings/migrations/statistics',
				rootProperty: 'statistics',
			}),
		},
		{
			name: 'Run Next Step',
			value: 'runNextStep',
			action: 'Run next migration step',
			description:
				"Import the next batch of a started migration and return its progress. Run it until 'current_stage' is 'completed'.",
			routing: operationRouting({ method: 'GET', path: '/settings/migrations/status' }),
		},
		{
			name: 'Start',
			value: 'start',
			action: 'Start migration',
			description:
				'Start importing affiliates, referrals, payouts and visits from another plugin. Refused while FluentAffiliate has data of its own: wipe it first.',
			routing: operationRouting({ method: 'POST', path: '/settings/migrations/start' }),
		},
		{
			name: 'Wipe All Data',
			value: 'wipe',
			action: 'Wipe all affiliate data',
			description:
				"Permanently delete every affiliate, group, referral, visit, payout, transaction and customer in FluentAffiliate. Can't be undone. Needs a WordPress administrator's login.",
			routing: operationRouting({ method: 'POST', path: '/settings/migrations/wipe' }),
		},
	],
	default: 'getAll',
};

const MIGRATORS = [
	{ name: 'AffiliateWP', value: 'affiliate_wp' },
	{ name: 'Affiliates Manager', value: 'affiliate_manager' },
	{ name: 'SliceWP', value: 'slicewp' },
	{ name: 'Solid Affiliate', value: 'solid_affiliate' },
	{ name: 'Ultimate Affiliate Pro', value: 'ultimate_affiliate' },
];

const migratorParam = (name: string, operations: string[], type: 'body' | 'query') => ({
	displayName: 'From Plugin',
	name,
	description: 'The affiliate plugin to import from. It must be active on the site.',
	type: 'options' as const,
	options: MIGRATORS,
	default: 'affiliate_wp',
	required: true,
	displayOptions: { show: show(operations) },
	routing: { send: { type, property: 'migrator' } },
});

export const migrationFields: INodeProperties[] = [
	migratorParam('migratorQuery', ['getStatistics', 'runNextStep'], 'query'),
	migratorParam('migratorBody', ['start'], 'body'),
	{
		displayName: 'Start Over',
		name: 'resetMigration',
		description: 'Whether to forget the progress of an unfinished run and start from the beginning',
		type: 'boolean',
		default: false,
		displayOptions: { show: show(['start']) },
		routing: { send: { type: 'body', property: 'reset_migration', value: YES_NO } },
	},
	{
		displayName: 'Confirmation',
		name: 'wipeConfirmation',
		description:
			"Type WIPE ALL DATA, in capitals, to confirm. Anything else is refused and nothing is deleted.",
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. WIPE ALL DATA',
		displayOptions: { show: show(['wipe']) },
		routing: { send: { type: 'body', property: 'confirmation' } },
	},
];
