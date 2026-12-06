# Changelog

## 0.2.0 (2026-12-06)

The node now covers every route of the free FluentAffiliate REST API (74 operations).

- Affiliate: Export, Get CRM Contact, Get CRM Options, Set CRM Lists, Set CRM Tags.
- Referral, Visit and Payout Transaction: Export. Payout Transaction: Export Payout File (PayPal format).
- New resource My Affiliate Account: Get Overview, Get Payout Transactions, Get Referrals, Get Settings, Get Stats, Get Visits, Update Settings.
- New resource Setting: email, MCP and referral settings, registration fields, Enable MCP Hub, Install Add-On.
- New resources Email Notification, Feature, Page and Lookup.
- New resources Integration (Get, Get Many, Get Product Options, Update, Update Status) and Migration (Get Many, Get Statistics, Start, Run Next Step, Wipe All Data).

## 0.1.2 (2026-12-05)

- The FluentAffiliate logo now fills its tile in the editor, instead of showing as a small blue square.

## 0.1.1 (2026-12-05)

- Credential and node documentation links now open the README's Credentials section.

## 0.1.0 (2026-12-05)

First release.

- FluentAffiliate API credential: application password, plain-permalink sites, method override.
- FluentAffiliate node: Affiliate resource (Create, Delete, Get, Get Many, Update, Update Status, Get Stats, Get Chart Stats, Get Referrals, Get Visits, Get Payout Transactions, Get Customers), Referral resource (Create, Delete, Get, Get Many, Update), Report resource (Get Stats, Get Chart Stats) and Visit resource (Get Many).
- FluentAffiliate node: Payout resource (Create, Get, Get Many, Get Referrals, Preview, Update) and Payout Transaction resource (Delete, Get Many, Mark All Paid, Update Status).
- FluentAffiliate Trigger: polls for New Affiliate, New Referral, New Visit and New Payout (newest ID cursor).
