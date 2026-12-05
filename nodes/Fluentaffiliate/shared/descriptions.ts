import type { INodeProperties } from 'n8n-workflow';

/**
 * Resource locators. Each has a searchable list mode first (the default),
 * then an ID mode. FluentAffiliate records have no addresses of their own,
 * so there are no URL modes. The modes are written out in full, inside
 * `modes`, so the linter sees them as locator modes.
 */
function idLocator(
	displayName: string,
	name: string,
	description: string,
	searchListMethod: string,
	example: string,
): INodeProperties {
	return {
		displayName,
		name,
		description,
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		required: true,
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				placeholder: `Select ${/^[AEIOU]/.test(displayName) ? 'an' : 'a'} ${displayName.toLowerCase()}...`,
				typeOptions: { searchListMethod, searchable: true },
			},
			{
				displayName: 'By ID',
				name: 'id',
				type: 'string',
				placeholder: `e.g. ${example}`,
				validation: [
					{
						type: 'regex',
						properties: { regex: '^[0-9]+$', errorMessage: `Enter a number, e.g. ${example}` },
					},
				],
			},
		],
	};
}

/** An affiliate, by its affiliate ID (not the WordPress user ID). */
export const affiliateLocator = idLocator(
	'Affiliate',
	'affiliateId',
	"The affiliate, by its affiliate ID. This is not the WordPress user ID; an affiliate's 'ID' field holds it.",
	'searchAffiliates',
	'12',
);

/** A WordPress user, by user ID. Creating an affiliate takes the user ID. */
export const userLocator = idLocator(
	'User',
	'userId',
	'The WordPress user to make an affiliate, by their numeric user ID',
	'searchUsers',
	'42',
);

/** A referral (a commission earned by an affiliate), by ID. */
export const referralLocator = idLocator(
	'Referral',
	'referralId',
	'The referral, by its numeric ID',
	'searchReferrals',
	'128',
);

/** A payout (a batch of commission payments), by ID. */
export const payoutLocator = idLocator(
	'Payout',
	'payoutId',
	'The payout, by its numeric ID',
	'searchPayouts',
	'7',
);

/** A transaction inside the chosen payout (one affiliate's payment), by ID. */
export const transactionLocator = idLocator(
	'Transaction',
	'transactionId',
	"The payout transaction (one affiliate's payment in the payout), by its numeric ID",
	'searchTransactions',
	'31',
);

export const SORT_DIRECTION_OPTIONS = [
	{ name: 'Ascending', value: 'ASC' },
	{ name: 'Descending', value: 'DESC' },
];

/** Turns `{ total_paid: { title, amount, ... } }` stat cards into `{ total_paid: amount }`. */
export const STAT_CARD_NOTE =
	'Each figure is returned as a number. Money is in the currency set in FluentAffiliate (Settings, Referral Settings).';
