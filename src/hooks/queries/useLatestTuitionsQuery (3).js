import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';

/**
 * Latest open tuition posts for the home-page demand section. Real data only —
 * the section renders nothing when the API returns an empty list.
 */
export const useLatestTuitions = (limit = 4) =>
    useQuery({
        queryKey: ['tuitions', 'latest', limit],
        queryFn: async () => {
            const res = await api.get(`/api/tuitions?page=1&limit=${limit}`);
            const raw = res.data?.data || res.data?.tuitions || res.data;
            return Array.isArray(raw) ? raw.slice(0, limit) : [];
        },
        staleTime: 60_000,
    });
