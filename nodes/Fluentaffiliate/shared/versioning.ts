import type { IDisplayOptions, INodeProperties } from 'n8n-workflow';
import { getManyFields } from './routing';

/**
 * Node version 1.1 (0.3.0) moves optional parameters into collections, as n8n's
 * review asked. Version 1 keeps its top-level parameters so saved workflows keep
 * working: each moved parameter is shown on version 1 only, and its collection
 * copy on 1.1 and later.
 */
export const VERSION_1 = { '@version': [1] };
export const FROM_VERSION_1_1 = { '@version': [{ _cnd: { gte: 1.1 } }] };

export interface CollectionMove {
	resource: string;
	operations: string[];
	/** Top-level parameters to move, by name. */
	fields: string[];
	/** The collection that takes them: an existing one on these operations, or a new one. */
	collection: { name: string; displayName?: string; placeholder?: string };
}

type Show = NonNullable<IDisplayOptions['show']>;

const showOf = (property: INodeProperties): Show => property.displayOptions?.show ?? {};

const sameOperations = (property: INodeProperties, resource: string, operations: string[]) => {
	const show = showOf(property);
	return (
		(show.resource as string[] | undefined)?.includes(resource) === true &&
		operations.every((operation) => (show.operation as string[] | undefined)?.includes(operation))
	);
};

/** The parameter as a collection option: no top-level display rules, never required. */
function asOption(property: INodeProperties): INodeProperties {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- dropped on purpose
	const { displayOptions, required, ...option } = property;
	return option;
}

/**
 * Applies the moves to a node's properties. Moved parameters are kept for
 * version 1 only; existing collections gain the options on every version (an
 * extra optional key changes nothing for saved workflows); new collections show
 * from version 1.1.
 */
export function moveToCollections(
	properties: INodeProperties[],
	moves: CollectionMove[],
): INodeProperties[] {
	const result = properties.map((property) => ({ ...property }));
	for (const move of moves) {
		const options: INodeProperties[] = [];
		let lastIndex = -1;
		for (const name of move.fields) {
			const property = result.find(
				(candidate) =>
					candidate.name === name &&
					candidate.type !== 'collection' &&
					(showOf(candidate).resource as string[] | undefined)?.includes(move.resource) === true &&
					move.operations.some((operation) =>
						(showOf(candidate).operation as string[] | undefined)?.includes(operation),
					),
			);
			if (!property) throw new Error(`No parameter ${name} on ${move.resource} ${move.operations}`);
			lastIndex = Math.max(lastIndex, result.indexOf(property));
			if (!property.displayOptions?.show?.['@version']) {
				property.displayOptions = {
					...property.displayOptions,
					show: { ...showOf(property), ...VERSION_1 },
				};
			}
			options.push(asOption(property));
		}

		const existing = result.find(
			(candidate) =>
				candidate.name === move.collection.name &&
				candidate.type === 'collection' &&
				sameOperations(candidate, move.resource, move.operations),
		);
		if (existing) {
			existing.options = [...(existing.options as INodeProperties[]), ...options].sort((a, b) =>
				a.displayName.localeCompare(b.displayName),
			);
			continue;
		}
		// A new collection goes right after the parameters it replaces.
		result.splice(lastIndex + 1, 0, {
			displayName: move.collection.displayName ?? 'Options',
			name: move.collection.name,
			type: 'collection',
			placeholder: move.collection.placeholder ?? 'Add Option',
			default: {},
			displayOptions: {
				show: { resource: [move.resource], operation: move.operations, ...FROM_VERSION_1_1 },
			},
			options: options.sort((a, b) => a.displayName.localeCompare(b.displayName)),
		});
	}
	return result;
}

/**
 * 'Return All' + 'Limit' from version 1.1 for operations whose endpoint returns
 * the whole list in one response. Version 1 keeps returning every item.
 */
export function wholeListLimitFields(resource: string, operations: string[]): INodeProperties[] {
	return getManyFields(
		{ resource: [resource], operation: operations, ...FROM_VERSION_1_1 },
		{ paginated: false },
	);
}
