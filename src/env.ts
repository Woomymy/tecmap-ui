import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  API_BASE_URL: {
    public: true,
    schema: (value) => value || '/'
  },
  INTERNAL_API_BASE_URL: {
    public: false,
    schema: (value) => value || '/'
  }
});
