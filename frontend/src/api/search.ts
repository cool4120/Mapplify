import { apiClient } from './client';

export interface SearchResult {
  id: string;
  type: 'hotel' | 'location';
  name: string;
  description: string;
  lat: number;
  lng: number;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

export const searchApi = {
  autocomplete: async (query: string): Promise<SearchResult[]> => {
    if (!query || query.length < 2) return [];
    const { data } = await apiClient.get<SearchResult[]>('/api/hotels/autocomplete', {
      params: { q: query },
    });
    return data;
  },
};
