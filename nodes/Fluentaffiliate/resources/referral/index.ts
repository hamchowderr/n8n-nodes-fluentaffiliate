import type { INodeProperties } from 'n8n-workflow';
import { affiliateLocator, referralLocator, SORT_DIRECTION_OPTIONS } from '../../shared/descriptions';
import { REFERRAL_ALL_FIELDS, REFERRAL_SIMPLE_FIELDS } from '../../shared/fields';
import {
	getManyFields,
	operationRouting,
	outputFields,
	parameterToBody,
} from '../../shared/routing';

const show = (operation: string[]) => ({ resource: ['referral'], operation });

const body = (property: string) => ({ send: { type: 'body' as const, property } });

export const referralOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['referral'] } },
	options: [
		{
			name: 'Create',
			value: 'create',
			action: 'Create referral',
			description:
				'Record a commission for an affiliate by hand, for a sale or sign-up FluentAffiliate did not track',
			routing: operationRouting({
				method: 'POST',
				path: '/referrals',
				rootProperty: 'referral',
				simplifyFields: REFERRAL_SIMPLE_FIELDS,
				preSend: [parameterToBody('affiliateId', 'affiliate_id')],
			}),
		},
		{
			name: 'Delete',
			value: 'delete',
			action: 'Delete referral',
			description: 'Permanently remove a referral. Refused once it is paid or in a payout.',
			routing: operationRouting({ method: 'DELETE', path: '/referrals/{referralId}', deleted: true }),
		},
		{
			name: 'Export',
			value: 'export',
			action: 'Export referrals',
			description:
				'Get up to 5,000 referrals in one call, as flat rows for a spreadsheet, with the affiliate name and email',
			routing: operationRouting({ method: 'GET', path: '/referrals/export', rootProperty: 'referrals' }),
		},
		{
			name: 'Get',
			value: 'get',
			action: 'Get referral',
			description: 'Get one referral with its visit, customer and payout',
			routing: operationRouting({
				method: 'GET',
				path: '/referrals/{referralId}',
				rootProperty: 'referral',
				simplifyFields: REFERRAL_SIMPLE_FIELDS,
			}),
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many referrals',
			description: 'List referrals from every affiliate, newest first',
			routing: operationRouting({
				method: 'GET',
				path: '/referrals',
				rootProperty: 'referrals.data',
				simplifyFields: REFERRAL_SIMPLE_FIELDS,
			}),
		},
		{
			name: 'Update',
			value: 'update',
			action: 'Update referral',
			description:
				"Replace a referral's amount, status, type and description. Refused once it is paid or in a payout.",
			routing: operationRouting({
				method: 'PATCH',
				path: '/referrals/{referralId}',
				rootProperty: 'referral',
				simplifyFields: REFERRAL_SIMPLE_FIELDS,
			}),
		},
	],
	default: 'getAll',
};

/** The statuses a referral can be given by hand; payouts set Processing and Paid. */
const WRITABLE_STATUS_OPTIONS = [
	{ name: 'Pending', value: 'pending', description: 'Waiting for review' },
	{ name: 'Rejected', value: 'rejected', description: 'Not paid' },
	{ name: 'Unpaid', value: 'unpaid', description: 'Approved and waiting for a payout' },
];

const STATUS_FILTER_OPTIONS = [
	{ name: 'Cancelled', value: 'cancelled', description: 'The order was refunded or cancelled' },
	{ name: 'Paid', value: 'paid' },
	...WRITABLE_STATUS_OPTIONS.slice(0, 1),
	{ name: 'Processing', value: 'processing', description: 'In a payout being paid' },
	...WRITABLE_STATUS_OPTIONS.slice(1),
];

const writeOps = ['create', 'update'];

export const referralFields: INodeProperties[] = [
	{ ...affiliateLocator, displayOptions: { show: show(['create']) } },
	{ ...referralLocator, displayOptions: { show: show(['delete', 'get', 'update']) } },
	{
		displayName: 'Amount',
		name: 'amount',
		description: 'The commission, in the site currency (not cents)',
		type: 'number',
		typeOptions: { minValue: 0, numberPrecision: 2 },
		default: 0,
		required: true,
		displayOptions: { show: show(writeOps) },
		routing: body('amount'),
	},
	{
		displayName: 'Status',
		name: 'status',
		description: 'The referral status. Payouts set Processing and Paid.',
		type: 'options',
		options: WRITABLE_STATUS_OPTIONS,
		default: 'unpaid',
		required: true,
		displayOptions: { show: show(writeOps) },
		routing: body('status'),
	},
	{
		displayName: 'Type',
		name: 'type',
		description: 'What the commission is for',
		type: 'options',
		options: [
			{ name: 'Opt-In', value: 'opt_in', description: 'A sign-up or lead' },
			{ name: 'Sale', value: 'sale' },
		],
		default: 'sale',
		required: true,
		displayOptions: { show: show(writeOps) },
		routing: body('type'),
	},
	{
		displayName: 'Description',
		name: 'description',
		description: 'What the referral was for. On Update, an empty value clears it.',
		type: 'string',
		default: '',
		placeholder: 'e.g. Annual plan, order 1042',
		displayOptions: { show: show(writeOps) },
		routing: body('description'),
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['create']) },
		options: [
			{
				displayName: 'Provider',
				name: 'provider',
				description: "Where the sale came from, e.g. 'fluent_cart' or 'woo'. Default: manual.",
				type: 'string',
				default: '',
				placeholder: 'e.g. fluent_cart',
				routing: body('provider'),
			},
			{
				displayName: 'Provider Order ID',
				name: 'providerId',
				description: "The order's ID in that provider",
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				routing: body('provider_id'),
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['export', 'getAll']) },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				description:
					"Matches the description, amount, campaign or provider. Written as 'field=value' it matches one field exactly, e.g. 'affiliate_id=12' or 'provider_id=1042'.",
				type: 'string',
				default: '',
				placeholder: 'e.g. affiliate_id=12',
				routing: { send: { type: 'query', property: 'search' } },
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: STATUS_FILTER_OPTIONS,
				default: 'unpaid',
				routing: { send: { type: 'query', property: 'status' } },
			},
			{
				displayName: 'Sort By',
				name: 'orderBy',
				type: 'options',
				options: [
					{ name: 'Amount', value: 'amount' },
					{ name: 'Created At', value: 'created_at' },
					{ name: 'ID', value: 'id' },
				],
				default: 'created_at',
				routing: { send: { type: 'query', property: 'order_by' } },
			},
			{
				displayName: 'Sort Direction',
				name: 'orderType',
				type: 'options',
				options: SORT_DIRECTION_OPTIONS,
				default: 'DESC',
				routing: { send: { type: 'query', property: 'order_type' } },
			},
		],
	},
	...getManyFields(show(['getAll'])),
	...outputFields(show(['create', 'get', 'getAll', 'update']), 'id', REFERRAL_ALL_FIELDS),
];
