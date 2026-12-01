import { BaseApi } from '@/shared/infrastructure/base-api.js';
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js';
import { iamInterceptor } from '@/iam/infrastructure/iam.interceptor.js';

const baseApi = new BaseApi();
baseApi.http.interceptors.request.use(iamInterceptor);

function createCollectionEndpoint(path) {
  const endpoint = new BaseEndpoint(baseApi, path);

  return {
    findBy(field, value) {
      return endpoint.http.get(endpoint.endpointPath, { params: { [field]: value } });
    },
    getById: (id) => endpoint.getById(id),
    create: (resource) => endpoint.create(resource),
    update: (id, resource) => endpoint.update(id, resource),
    delete: (id) => endpoint.delete(id),
  };
}

export const userProfilesApi = createCollectionEndpoint('/api/v1/user_profiles');
export const goalsApi = createCollectionEndpoint('/api/v1/goals');
export const preferencesApi = createCollectionEndpoint('/api/v1/preferences');
export const restrictionsApi = createCollectionEndpoint('/api/v1/restrictions');
export const nutritionistProfilesApi = createCollectionEndpoint('/api/v1/nutritionist_profiles');
