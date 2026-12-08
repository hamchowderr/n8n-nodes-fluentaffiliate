import type { INodeProperties } from 'n8n-workflow';
import { getManyFields, IF_SET, operationRouting, YES_NO } from '../../shared/routing';

/**
 * The affiliate portal routes (`/portal/*`, FluentAffiliate's `UserPolicy`).
 * They act as the WordPress user of the credential, who must be an active
 * affiliate. Every other resource needs a manager or an administrator.
 */
const show = (operation: string[]) => ({ resource: ['portal'], operation });

const NOTE = " Acts as the credential's WordPress user, who must be an active affiliate.";

export const portalOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['portal'] } },
	options: [
		{
			name: 'Get Overview',
			value: 'getOverview',
			action: 'Get my affiliate account overview',
			description:
				'Get the referral link parts, profile, currency, coupons and portal menu of your own affiliate account.' +
				NOTE,
			routing: operationRouting({ method: 'GET', path: '/portal/bootstrap' }),
		},
		{
			name: 'Get Payout Transactions',
			value: 'getTransactions',
			action: 'Get my payout transactions',
			description:
				'List the payments made to your own affiliate account, newest first.' + NOTE,
			routing: operationRouting({
				method: 'GET',
				path: '/portal/transactions',
				rootProperty: 'transactions.data',
			}),
		},
		{
			name: 'Get Referrals',
			value: 'getReferrals',
			action: 'Get my referrals',
			description:
				'List the referrals of your own affiliate account, newest first, with when each one can be paid.' +
				NOTE,
			routing: operationRouting({
				method: 'GET',
				path: '/portal/referrals',
				rootProperty: 'referrals.data',
			}),
		},
		{
			name: 'Get Settings',
			value: 'getSettings',
			action: 'Get my affiliate settings',
			description:
				'Get the payment details and email preference of your own affiliate account.' + NOTE,
			routing: operationRouting({ method: 'GET', path: '/portal/settings' }),
		},
		{
			name: 'Get Stats',
			value: 'getStats',
			action: 'Get my affiliate stats',
			description:
				'Get the paid and unpaid totals, referral count, conversion rate and 5 latest referrals of your own affiliate account.' +
				NOTE,
			routing: operationRouting({ method: 'GET', path: '/portal/stats' }),
		},
		{
			name: 'Get Visits',
			value: 'getVisits',
			action: 'Get my visits',
			description:
				'List the visits through your own referral link, newest first, and whether each one converted.' +
				NOTE,
			routing: operationRouting({ method: 'GET', path: '/portal/visits', rootProperty: 'visits.data' }),
		},
		{
			name: 'Update Settings',
			value: 'updateSettings',
			action: 'Update my affiliate settings',
			description:
				'Change the payment details and email preference of your own affiliate account.' + NOTE,
			routing: operationRouting({ method: 'POST', path: '/portal/settings' }),
		},
	],
	default: 'getStats',
};

export const portalFields: INodeProperties[] = [
	{
		displayName: 'Referral Emails',
		name: 'portalRefEmail',
		description:
			'Whether to get an email for each new referral. FluentAffiliate needs this setting on every update.',
		type: 'boolean',
		required: true,
		default: true,
		displayOptions: { show: show(['updateSettings']) },
		routing: {
			send: { type: 'body', property: 'settings.ref_email_notification', value: YES_NO },
		},
	},
	{
		displayName: 'Payment Email',
		name: 'portalPaymentEmail',
		description:
			"The PayPal email payouts go to. Required when the site pays by PayPal, FluentAffiliate's default.",
		type: 'string',
		placeholder: 'e.g. name@email.com',
		default: '',
		displayOptions: { show: show(['updateSettings']) },
		routing: { send: { type: 'body', property: 'settings.payment_email', value: IF_SET } },
	},
	{
		displayName: 'Bank Details',
		name: 'portalBankDetails',
		description: 'The bank account payouts go to. Required when the site pays by bank transfer.',
		type: 'string',
		typeOptions: { rows: 3 },
		default: '',
		displayOptions: { show: show(['updateSettings']) },
		routing: { send: { type: 'body', property: 'settings.bank_details', value: IF_SET } },
	},
	...getManyFields(show(['getReferrals', 'getTransactions', 'getVisits'])),
];
