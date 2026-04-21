import { apiClient } from './client';
import { Bounds, Hotel } from '../types';

export const hotelApi = {
  searchHotelsInBounds: async (bounds: Bounds): Promise<Hotel[]> => {
    const { data } = await apiClient.get<Hotel[]>('/api/hotels/search', {
      params: bounds,
    });
    return data;
  },
  
  // Example for future endpoints:
  // getHotelById: async (id: string) => ...
};
