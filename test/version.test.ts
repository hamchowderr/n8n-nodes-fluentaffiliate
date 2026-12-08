import type { INodeProperties } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { Fluentaffiliate } from '../nodes/Fluentaffiliate/Fluentaffiliate.node';
import { COLLECTION_MOVES, WHOLE_LIST_LIMITS } from '../nodes/Fluentaffiliate/resources/version1_1';

const description = new Fluentaffiliate().description;
const properties = description.properties;

type Condition = { _cnd: { gte: number } };

/** Whether a top-level parameter shows for this resource, operation and node version. */
function shows(
	property: INodeProperties,
	resource: string,
	operation: string,
	version: number,
	{ withLimit = false } = {},
) {
	const show = property.displayOptions?.show ?? {};
	if (show.resource && !(show.resource as string[]).includes(resource)) return false;
	if (show.operation && !(show.operation as string[]).includes(operation)) return false;
	const versions = show['@version'] as Array<number | Condition> | undefined;
	if (versions) {
		const ok = versions.some((rule) =>
			typeof rule === 'number' ? rule === version : version >= rule._cnd.gte,
		);
		if (!ok) return false;
	}
	return withLimit || !show.returnAll;
}

const visible = (resource: string, operation: string, version: number) =>
	properties.filter((property) => shows(property, resource, operation, version));

const operationsOf = (resource: string) =>
	properties
		.filter((property) => property.name === 'operation')
		.find((property) => (property.displayOptions?.show?.resource as string[]).includes(resource))
		?.options as Array<{ value: string }>;

describe('node version 1.1', () => {
	it('adds version 1.1 and makes it the default', () => {
		expect(description.version).toEqual([1, 1.1]);
		expect(description.defaultVersion).toBe(1.1);
	});

	for (const move of COLLECTION_MOVES) {
		for (const operation of move.operations) {
			it(`${move.resource} ${operation}: ${move.fields.join(', ')} move into '${move.collection.name}'`, () => {
				const v1 = visible(move.resource, operation, 1).map((property) => property.name);
				const v11 = visible(move.resource, operation, 1.1);
				for (const field of move.fields) expect(v1).toContain(field);
				const v11Names = v11.map((property) => property.name);
				for (const field of move.fields) expect(v11Names).not.toContain(field);
				const collection = v11.find((property) => property.name === move.collection.name);
				expect(collection?.type).toBe('collection');
				const optionNames = (collection?.options as INodeProperties[]).map((option) => option.name);
				expect(optionNames).toEqual(expect.arrayContaining(move.fields));
			});
		}
	}

	it('leaves no optional top-level text, date or JSON parameter on version 1.1', () => {
		const resources = (properties[0].options as Array<{ value: string }>).map((r) => r.value);
		const loose: string[] = [];
		for (const resource of resources) {
			for (const { value: operation } of operationsOf(resource)) {
				for (const property of visible(resource, operation, 1.1)) {
					if (property.required) continue;
					if (['string', 'dateTime', 'json', 'resourceLocator'].includes(property.type)) {
						loose.push(`${resource} ${operation} ${property.name}`);
					}
				}
			}
		}
		// Set CRM Tags / Lists: the ID list is the operation itself; empty clears the set.
		expect(loose).toEqual(['affiliate setCrmLists crmListIds', 'affiliate setCrmTags crmTagIds']);
	});

	it('gives every list returned whole by the API Return All and Limit on version 1.1 only', () => {
		for (const [resource, operations] of WHOLE_LIST_LIMITS) {
			for (const operation of operations) {
				const v11 = visible(resource, operation, 1.1).map((property) => property.name);
				const v1 = visible(resource, operation, 1).map((property) => property.name);
				expect(v11, `${resource} ${operation}`).toContain('returnAll');
				expect(v1, `${resource} ${operation}`).not.toContain('returnAll');
				const limit = properties.find(
					(property) =>
						property.name === 'limit' &&
						shows(property, resource, operation, 1.1, { withLimit: true }),
				);
				expect(limit?.routing?.output?.maxResults).toBe('={{ $value }}');
				expect(limit?.routing?.send).toBeUndefined();
			}
		}
	});

	it('keeps Referral Emails at the top level and required, as the API needs it', () => {
		const field = visible('portal', 'updateSettings', 1.1).find((p) => p.name === 'portalRefEmail');
		expect(field?.required).toBe(true);
	});
});
