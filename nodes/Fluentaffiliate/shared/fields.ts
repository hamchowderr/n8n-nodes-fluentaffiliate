/**
 * 'Simplified' and 'Selected Fields' sets for records that more than one
 * resource returns (a referral comes back from Referral, Affiliate and
 * Payout operations). Field lists seen live on nodes-lab, FluentAffiliate
 * 1.8.0 free, 2026-12-05. The first field of each simplified set is the ID,
 * which 'Selected Fields' always keeps.
 */

export const REFERRAL_SIMPLE_FIELDS = [
	'id',
	'affiliate_id',
	'amount',
	'currency',
	'status',
	'type',
	'description',
	'order_total',
	'provider',
	'created_at',
];

export const REFERRAL_ALL_FIELDS = [
	'affiliate',
	'affiliate_id',
	'amount',
	'created_at',
	'currency',
	'customer',
	'customer_id',
	'description',
	'hold_until',
	'id',
	'order_total',
	'parent_id',
	'payout',
	'payout_id',
	'payout_transaction_id',
	'products',
	'provider',
	'provider_id',
	'provider_sub_id',
	'provider_url',
	'settings',
	'status',
	'type',
	'updated_at',
	'utm_campaign',
	'visit',
	'visit_id',
];

export const VISIT_SIMPLE_FIELDS = [
	'id',
	'affiliate_id',
	'url',
	'referrer',
	'utm_source',
	'utm_medium',
	'utm_campaign',
	'referral_id',
	'created_at',
];

export const VISIT_ALL_FIELDS = [
	'affiliate',
	'affiliate_id',
	'created_at',
	'id',
	'ip',
	'referral_id',
	'referrals',
	'referrer',
	'updated_at',
	'url',
	'user_id',
	'utm_campaign',
	'utm_medium',
	'utm_source',
];

/** A payout transaction: one affiliate's payment within a payout. */
export const TRANSACTION_SIMPLE_FIELDS = [
	'id',
	'payout_id',
	'affiliate_id',
	'total_amount',
	'currency',
	'status',
	'payout_method',
	'referrals_count',
	'created_at',
	'updated_at',
];

export const TRANSACTION_ALL_FIELDS = [
	'affiliate',
	'affiliate_id',
	'created_at',
	'created_by',
	'currency',
	'currency_symbol',
	'id',
	'payout',
	'payout_id',
	'payout_method',
	'referrals_count',
	'settings',
	'status',
	'total_amount',
	'updated_at',
];
