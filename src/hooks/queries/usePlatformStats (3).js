import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';

/**
 * Real platform counts for the landing-page stats band (public endpoint,
 * cached 600s server-side). Returns null while loading; callers hide the
 * band rather than showing fabricated numbers.
 */
export const usePlatformStats = () =>
    useQuery({
        queryKey: ['stats', 'public'],
        queryFn: async () => {
            const res = await api.get('/api/analytics/public');
            return res.data;
        },
        staleTime: 300_000,
    });
