import type {
	IDataObject,
	ILoadOptionsFunctions,
	INodeListSearchItems,
	INodeListSearchResult,
} from 'n8n-workflow';
import { fluentApiRequest, getPath } from '../shared/transport';

const SEARCH_PAGE_SIZE = 50;

interface SearchSpec {
	endpoint: string;
	/** Where the records sit, e.g. `affiliates.data`. The paginator is its parent. */
	dataPath: string;
	label: (record: IDataObject) => string;
	value: (record: IDataObject) => string;
	extraQs?: IDataObject;
	/** The endpoint has no `search` parameter: filter each page here instead. */
	localFilter?: boolean;
	pro?: boolean;
}

/**
 * One list-search method per searchable list. Pages on while the paginator
 * has a next page (`last_page`). Lists that come back whole have no paginator.
 */
function makeSearch(spec: SearchSpec) {
	return async function (
		this: ILoadOptionsFunctions,
		filter?: string,
		paginationToken?: string,
	): Promise<INodeListSearchResult> {
		const page = paginationToken ? Number(paginationToken) : 1;
		const qs: IDataObject = { ...(spec.extraQs ?? {}), page, per_page: SEARCH_PAGE_SIZE };
		if (filter && !spec.localFilter) qs.search = filter;
		const response = await fluentApiRequest.call(this, 'GET', spec.endpoint, qs, undefined, {
			pro: spec.pro,
		});
		const records = getPath(response, spec.dataPath);
		let list = Array.isArray(records) ? (records as IDataObject[]) : [];
		if (filter && spec.localFilter) {
			const needle = filter.toLowerCase();
			list = list.filter((record) => spec.label(record).toLowerCase().includes(needle));
		}
		const results: INodeListSearchItems[] = list.map((record) => ({
			name: spec.label(record),
			value: spec.value(record),
		}));
		const paginator = getPath(response, spec.dataPath.split('.').slice(0, -1).join('.'));
		const lastPage = Number(getPath(paginator, 'last_page') ?? 0);
		const hasMore = lastPage > 0 && page < lastPage;
		return { results, paginationToken: hasMore ? String(page + 1) : undefined };
	};
}

/** "Lab Member (#3)": an affiliate's name from its WordPress user, with the affiliate ID. */
function affiliateLabel(record: IDataObject): string {
	const name =
		getPath(record, 'user_details.full_name') ??
		getPath(record, 'user.display_name') ??
		record.payment_email ??
		'Affiliate';
	return `${String(name)} (#${String(record.id)})`;
}

/** Money as FluentAffiliate stores it: a decimal amount in the site currency. */
function amount(value: unknown, currency: unknown): string {
	const number = Number(value ?? 0);
	return `${Number.isFinite(number) ? number.toFixed(2) : String(value)}${currency ? ` ${String(currency)}` : ''}`;
}

/**
 * Transactions of the payout chosen in the node. The route is paginated and
 * searchable, like the top-level lists.
 */
async function searchTransactions(
	this: ILoadOptionsFunctions,
	filter?: string,
	paginationToken?: string,
): Promise<INodeListSearchResult> {
	const payoutId = String(
		this.getCurrentNodeParameter('payoutId', { extractValue: true }) ?? '',
	).trim();
	if (!/^[0-9]+$/.test(payoutId)) return { results: [] };
	return makeSearch({
		endpoint: `/payouts/${payoutId}/transactions`,
		dataPath: 'transactions.data',
		label: (r) =>
			`${String(getPath(r, 'affiliate.user.display_name') ?? `Affiliate ${String(r.affiliate_id)}`)}: ${amount(r.total_amount, r.currency)}, ${String(r.status)} (#${String(r.id)})`,
		value: (r) => String(r.id),
	}).call(this, filter, paginationToken);
}

export const listSearch = {
	searchAffiliates: makeSearch({
		endpoint: '/affiliates',
		dataPath: 'affiliates.data',
		label: affiliateLabel,
		value: (r) => String(r.id),
	}),
	searchUsers: makeSearch({
		endpoint: '/settings/options/users',
		dataPath: 'users',
		label: (r) => `${String(r.display_name)} (#${String(r.ID)})`,
		value: (r) => String(r.ID),
		extraQs: { exclude_affiliates: 1 },
	}),
	searchReferrals: makeSearch({
		endpoint: '/referrals',
		dataPath: 'referrals.data',
		label: (r) =>
			`${String(r.description || r.type || 'Referral')}: ${amount(r.amount, r.currency)}, ${String(r.status)} (#${String(r.id)})`,
		value: (r) => String(r.id),
	}),
	searchPayouts: makeSearch({
		endpoint: '/payouts',
		dataPath: 'payouts.data',
		label: (r) => `${String(r.title)}: ${String(r.status)} (#${String(r.id)})`,
		value: (r) => String(r.id),
	}),
	searchTransactions,
};
