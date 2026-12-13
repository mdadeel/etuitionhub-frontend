import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';

const buildParams = (params = {}) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
        if (v != null && v !== '') sp.append(k, v);
    }
    return sp.toString();
};

/**
 * Admin payments dashboard — full list across all students/tutors.
 */
export const useAllPaymentsQuery = (params = {}) =>
    useQuery({
        queryKey: ['payments', 'all', params],
        queryFn: async () => {
            const res = await api.get(`/api/payments/all?${buildParams(params)}`);
            return res.data;
        },
    });
