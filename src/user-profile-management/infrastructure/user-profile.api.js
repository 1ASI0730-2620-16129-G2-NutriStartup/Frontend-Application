import { BaseApi } from '@/shared/infrastructure/base-api.js';
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js';
import { iamInterceptor } from '@/iam/infrastructure/iam.interceptor.js';

const baseApi = new BaseApi();
baseApi.http.interceptors.request.use(iamInterceptor);

function toSnakeCase(value) {
  if (Array.isArray(value)) {
    return value.map(toSnakeCase);
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, nestedValue]) => [key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`), toSnakeCase(nestedValue)]));
  }

  return value;
}

function toCamelCase(value) {
  if (Array.isArray(value)) {
    return value.map(toCamelCase);
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, nestedValue]) => [key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), toCamelCase(nestedValue)]));
  }

  return value;
}

function normalizeResponse(request) {
  return request.then(response => ({...response, data: toSnakeCase(response.data)}));
}

function createCollectionEndpoint(path) {
  const endpoint = new BaseEndpoint(baseApi, path);

  return {
    findBy(field, value) {
      return normalizeResponse(endpoint.http.get(endpoint.endpointPath, {params: { [field]: value }}));
    },
    getById(id) {
      return normalizeResponse(endpoint.getById(id));
    },

    create(resource) {
      return normalizeResponse(endpoint.create(toCamelCase(resource)));
    },

    update(id, resource) {
      return normalizeResponse(endpoint.update(id, toCamelCase(resource)));
    },

    delete(id) {
      return normalizeResponse(endpoint.delete(id));
    }
  };
}

export const userProfilesApi = createCollectionEndpoint('/api/v1/user_profiles');
export const goalsApi = createCollectionEndpoint('/api/v1/goals');
export const preferencesApi = createCollectionEndpoint('/api/v1/preferences');
export const restrictionsApi = createCollectionEndpoint('/api/v1/restrictions');
export const nutritionistProfilesApi = createCollectionEndpoint('/api/v1/nutritionist_profiles');
