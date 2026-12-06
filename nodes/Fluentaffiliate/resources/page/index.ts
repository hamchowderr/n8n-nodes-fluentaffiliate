import type { INodeProperties } from 'n8n-workflow';
import { IF_SET, operationRouting } from '../../shared/routing';

/** Published WordPress pages, for the affiliate portal page (`/settings/pages`). */
const show = (operation: string[]) => ({ resource: ['page'], operation });

export const pageOperations: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['page'] } },
	options: [
		{
			name: 'Create',
			value: 'create',
			action: 'Create portal page',
			description:
				"Publish a new WordPress page that shows the affiliate portal. Set it as the portal in 'Setting › Update Referral Settings'.",
			routing: operationRouting({ method: 'POST', path: '/settings/create-page', rootProperty: 'page' }),
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many pages',
			description: 'List the published WordPress pages with their IDs and links, by title',
			routing: operationRouting({ method: 'GET', path: '/settings/pages', rootProperty: 'pages' }),
		},
	],
	default: 'getAll',
};

export const pageFields: INodeProperties[] = [
	{
		displayName: 'Title',
		name: 'pageTitle',
		description: 'The title of the new page. Refused when a page with this slug exists.',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. Affiliate Portal',
		displayOptions: { show: show(['create']) },
		routing: { send: { type: 'body', property: 'title' } },
	},
	{
		displayName: 'Search',
		name: 'pageSearch',
		description: 'Only pages whose title or slug contains this text',
		type: 'string',
		default: '',
		placeholder: 'e.g. portal',
		displayOptions: { show: show(['getAll']) },
		routing: { send: { type: 'query', property: 'search', value: IF_SET } },
	},
];
