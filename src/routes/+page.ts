import type { paths } from '#lib/api_schema.js';
import createClient from 'openapi-fetch';
import type { PageLoad } from './$types';
import { apiBaseUrl } from '#lib/constants.js';

export const load: PageLoad = async ({ fetch }) => {
  const client = createClient<paths>({
    baseUrl: apiBaseUrl,
    fetch: fetch
  });

  const [routes, vehicles, stops] = await Promise.all([
    client.GET('/api/v1/routes/count'),
    client.GET('/api/v1/vehicles/count'),
    client.GET('/api/v1/stops/count')
  ]);

  return {
    routesCount: routes.data?.count,
    vehiclesCount: vehicles.data?.count,
    stopsCount: stops.data?.count
  };
};
