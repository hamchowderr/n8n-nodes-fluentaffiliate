import { describe, expect, it } from 'vitest';
import { FluentaffiliateApi } from '../credentials/FluentaffiliateApi.credentials';

const credential = new FluentaffiliateApi();
const credentials = {
	url: 'example.com/wp-admin/',
	username: 'admin',
	password: 'test-key-000',
	urlStyle: 'pretty',
	methodOverride: false,
};

describe('FluentaffiliateApi', () => {
	it('tests against a cheap read any FluentAffiliate manager can do', () => {
		expect(credential.test.request).toMatchObject({
			method: 'GET',
			url: '/reports/dashboard-stats',
		});
	});

	it('marks only the application password as secret', () => {
		const secret = credential.properties
			.filter((property) => property.typeOptions?.password)
			.map((property) => property.name);
		expect(secret).toEqual(['password']);
	});

	it('adds basic auth and builds the site URL', async () => {
		const options = await credential.authenticate(credentials, {
			url: '/affiliates',
			method: 'GET',
		});
		expect(options.url).toBe('https://example.com/wp-json/fluent-affiliate/v2/affiliates');
		expect(options.auth).toEqual({ username: 'admin', password: 'test-key-000' });
	});

	it('uses rest_route on plain-permalink sites', async () => {
		const options = await credential.authenticate(
			{ ...credentials, urlStyle: 'plain' },
			{ url: '/affiliates', method: 'GET', qs: { per_page: 1 } },
		);
		expect(options.url).toBe('https://example.com/');
		expect(options.qs).toEqual({ rest_route: '/fluent-affiliate/v2/affiliates', per_page: 1 });
	});
});
