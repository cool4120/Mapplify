import { useState } from 'react';
import useSWR from 'swr';
import { Hotel, Bounds } from '../types';
import { fetcher } from '../api/client';

export const useHotels = () => {
  const [activeBounds, setActiveBounds] = useState<Bounds | null>(null);

  // Memoize the SWR key based strictly on relative path and query params.
  // We no longer hardcode 'localhost:3000' here.
  // We round coordinates to 3 decimal places (approx 100m) to increase SWR cache hits on map micro-pans.
  const swrKey = activeBounds 
    ? `/api/hotels/search?north=${activeBounds.north.toFixed(3)}&south=${activeBounds.south.toFixed(3)}&east=${activeBounds.east.toFixed(3)}&west=${activeBounds.west.toFixed(3)}` 
    : null;

  // useSWR automatically handles caching!
  // The fetcher uses our modular apiClient which automatically prepends the correct BaseUrl natively.
  const { data: hotels, isLoading, error } = useSWR<Hotel[]>(swrKey, fetcher, {
    keepPreviousData: true, 
    revalidateOnFocus: false 
  });

  const fetchHotelsInBounds = (bounds: Bounds) => {
    setActiveBounds(bounds);
  };

  return { 
    hotels: hotels || [], 
    isLoading, 
    error,
    fetchHotelsInBounds 
  };
};
