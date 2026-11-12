import { apiBaseUrl } from '#lib/constants.js';
import type { Handle, HandleFetch } from '@sveltejs/kit/hooks';
import { INTERNAL_API_BASE_URL } from '$app/env/private';

export const handle: Handle = async ({ event, resolve }) => {
  return resolve(event, {
    filterSerializedResponseHeaders(name) {
      // SvelteKit doesn't serialize any headers on server-side fetches by default but openapi-fetch uses this header for empty responses.
      return name === 'content-length';
    }
  });
};

export const handleFetch: HandleFetch = async ({ request, fetch }) => {
  if (request.url.startsWith(apiBaseUrl)) {
    const newUrl = request.url.replace(apiBaseUrl, INTERNAL_API_BASE_URL);

    return fetch(newUrl, request);
  }

  return fetch(request);
};
