import type { INodeProperties } from 'n8n-workflow';
import { jsonBody, operationRouting, YES_NO } from '../../shared/routing';

/** Optional features (`/settings/features`), such as the affiliate QR code. */
const show = (operation: string[]) => ({ resource: ['feature'], operation });

export const featureOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['feature'] } },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get feature',
			description: "Get whether a feature is on, and its settings",
			routing: operationRouting({ method: 'GET', path: '/settings/features/{featureKey}' }),
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many features',
			description: 'List the optional features, whether each is on, and whether it needs Pro',
			routing: operationRouting({ method: 'GET', path: '/settings/features', rootProperty: 'features' }),
		},
		{
			name: 'Update',
			value: 'update',
			action: 'Update feature',
			description:
				'Turn a feature on or off and save its settings. Features marked Pro need FluentAffiliate Pro.',
			routing: operationRouting({ method: 'POST', path: '/settings/features/{featureKey}' }),
		},
	],
	default: 'getAll',
};

export const featureFields: INodeProperties[] = [
	{
		displayName: 'Feature',
		name: 'featureKey',
		description: "The feature's key. 'Get Many' lists them.",
		type: 'options',
		options: [
			{ name: 'Affiliate QR Code', value: 'affiliate_qr_code' },
			{ name: 'Social Media Share (Pro)', value: 'social_media_share' },
		],
		default: 'affiliate_qr_code',
		required: true,
		displayOptions: { show: show(['get', 'update']) },
	},
	{
		displayName: 'On',
		name: 'featureEnabled',
		description: 'Whether the feature is on',
		type: 'boolean',
		default: true,
		displayOptions: { show: show(['update']) },
		routing: { send: { type: 'body', property: 'is_enabled', value: YES_NO } },
	},
	{
		displayName: 'Settings',
		name: 'featureSettings',
		description:
			"The feature's settings as JSON, as 'Get' returns them under 'settings'. Leave empty to keep them.",
		type: 'json',
		default: '{}',
		displayOptions: { show: show(['update']) },
		routing: jsonBody('settings'),
	},
];
