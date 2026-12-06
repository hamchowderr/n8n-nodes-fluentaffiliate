import type { INodeProperties } from 'n8n-workflow';
import { IF_SET, operationRouting, YES_NO } from '../../shared/routing';

/** The emails FluentAffiliate sends (`/settings/email-config/emails`). */
const show = (operation: string[]) => ({ resource: ['emailNotification'], operation });

export const emailNotificationOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['emailNotification'] } },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many email notifications',
			description:
				'List the emails FluentAffiliate sends to admins and affiliates, with their subject, body and whether they are on',
			routing: operationRouting({
				method: 'GET',
				path: '/settings/email-config/emails',
				rootProperty: 'emails',
			}),
		},
		{
			name: 'Update',
			value: 'update',
			action: 'Update email notification',
			description:
				'Turn one email on or off, or change its subject or body. Turning it off also resets its body to the default.',
			routing: operationRouting({
				method: 'PATCH',
				path: '/settings/email-config/emails',
				rootProperty: 'settings',
			}),
		},
	],
	default: 'getAll',
};

const data = (property: string, value = '={{ $value }}') => ({
	send: { type: 'body' as const, property: `data.${property}`, value },
});

export const emailNotificationFields: INodeProperties[] = [
	{
		displayName: 'Email',
		name: 'emailKey',
		description: 'The email to change',
		type: 'options',
		options: [
			{ name: 'Account Approved (to Affiliate)', value: 'account_approved_to_affiliate' },
			{ name: 'Application Received (to Affiliate)', value: 'pending_account_created_to_affiliate' },
			{ name: 'New Affiliate Signup (to Admin)', value: 'account_created_to_admin' },
			{ name: 'New Referral (to Admin)', value: 'new_sale_to_admin' },
			{ name: 'New Referral (to Affiliate)', value: 'new_sale_to_affiliate' },
			{ name: 'Payout Sent (to Affiliate)', value: 'payout_to_affiliate' },
		],
		default: 'new_sale_to_affiliate',
		required: true,
		displayOptions: { show: show(['update']) },
		routing: { send: { type: 'body', property: 'email_key' } },
	},
	{
		displayName: 'Update Fields',
		name: 'emailUpdateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['update']) },
		options: [
			{
				displayName: 'Active',
				name: 'active',
				description: 'Whether FluentAffiliate sends this email',
				type: 'boolean',
				default: true,
				routing: data('active', YES_NO),
			},
			{
				displayName: 'Body',
				name: 'emailBody',
				description:
					"The email body in HTML. Smart codes such as {{affiliate.name}} work. Also turn off 'Use Default Body'.",
				type: 'string',
				typeOptions: { rows: 6 },
				default: '',
				routing: data('email_body', IF_SET),
			},
			{
				displayName: 'Subject',
				name: 'subject',
				type: 'string',
				default: '',
				placeholder: 'e.g. You earned a new commission',
				routing: data('subject', IF_SET),
			},
			{
				displayName: 'Use Default Body',
				name: 'isDefaultBody',
				description: "Whether to send FluentAffiliate's default body instead of 'Body'",
				type: 'boolean',
				default: true,
				routing: data('is_default_body', YES_NO),
			},
		],
	},
];
