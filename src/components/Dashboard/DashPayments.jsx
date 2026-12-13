import { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Skeleton } from "@/components/ui/skeleton";
import { 
    ShieldCheck, 
    Database, 
    Clock, 
    CheckCircle2, 
    XCircle,
    ChevronLeft,
    ChevronRight,
    AlertTriangle,
    ShieldAlert,
    Banknote,
    Layers,
    AlertOctagon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DataTable from "@/components/ui/data-table";
import { StatusBadge, ActionMenu } from '@/components/ui';
import DashboardPageHeader from '../shared/DashboardPageHeader';
import EmptyState from '../shared/EmptyState';
import { cn } from "@/lib/utils";

const BkashIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#D12053"/>
        <path d="M7 7h3.5l2.5 5.5L15.5 7H19l-4.5 9h-3L7 7z" fill="white"/>
    </svg>
);
const NagadIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#F7941D"/>
        <path d="M7 7h4c2.5 0 4 1.5 4 3.5S13.5 14 11 14H7V7zm0 7h4.5c1.8 0 3-1 3-2.5S13.3 9 11.5 9H7v5z" fill="white"/>
    </svg>
);
const RocketIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#8C3494"/>
        <path d="M8 7l4 5-4 5M12 7l4 5-4 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);
const BankTransferIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>
    </svg>
);

const METHOD_ICONS = { bkash: BkashIcon, nagad: NagadIcon, rocket: RocketIcon, bank: BankTransferIcon };

const PAYMENT_METHOD_LABELS = {
    bkash: { name: 'bKash' },
    nagad: { name: 'Nagad' },
    rocket: { name: 'Rocket' },
    bank: { name: 'Bank Transfer' }
};

const DashPayments = () => {
    const queryClient = useQueryClient();
    const [filter, setFilter] = useState('pending_verification');
    const [processingId, setProcessingId] = useState(null);
    const [page, setPage] = useState(1);
    const limit = 25;

    // Batch 6: ?status= is filtered server-side (was a page-slice + client
    // filter mismatch). 'all' and the client-side fraud view omit the param.
    const { data: paymentsEnvelope, isLoading: loading } = useQuery({
        queryKey: ['admin', 'payments', page, filter],
        queryFn: async ({ signal }) => {
            const params = new URLSearchParams({ page, limit });
            if (filter !== 'all' && filter !== 'fraud_duplicates') params.append('status', filter);
            const res = await api.get(`/api/payments/all?${params.toString()}`, { signal });
            return res.data;
        },
        staleTime: 30_000,
        placeholderData: keepPreviousData,
    });
    const { data: reconciliation = null } = useQuery({
        queryKey: ['admin', 'finance', 'reconciliation'],
        queryFn: async ({ signal }) => {
            const res = await api.get('/api/admin/finance/reconciliation', { signal });
            return res.data?.data || null;
        },
        staleTime: 60_000,
        placeholderData: keepPreviousData,
    });

    // Backend returns { payments, total, page, limit } or just array.
    const { payments, total } = useMemo(() => {
        if (Array.isArray(paymentsEnvelope)) return { payments: paymentsEnvelope, total: paymentsEnvelope.length };
        return { payments: paymentsEnvelope?.payments || [], total: paymentsEnvelope?.total || 0 };
    }, [paymentsEnvelope]);

    const refreshPayments = () => {
        queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
        queryClient.invalidateQueries({ queryKey: ['admin', 'finance', 'reconciliation'] });
    };

    // Modal state for approve confirm
    const [approveOpen, setApproveOpen] = useState(false);
    const [approveId, setApproveId] = useState(null);

    // Modal state for reject
    const [rejectOpen, setRejectOpen] = useState(false);
    const [rejectId, setRejectId] = useState(null);
    const [rejectReason, setRejectReason] = useState('Invalid transaction ID');


    const duplicateTrxMap = useMemo(() => {
        if (!reconciliation?.fraudAlerts) return new Map();
        const map = new Map();
        reconciliation.fraudAlerts.forEach(alert => {
            map.set(alert.transactionId, alert);
        });
        return map;
    }, [reconciliation]);

    const duplicateTrxIds = useMemo(() => {
        return new Set(duplicateTrxMap.keys());
    }, [duplicateTrxMap]);

    // Reset to page 1 when filter changes
    useEffect(() => {
        setPage(1);
    }, [filter]);

    const handleVerify = async (id) => {
        setApproveId(id);
        setApproveOpen(true);
    };

    const confirmApprove = async () => {
        setProcessingId(approveId);
        setApproveOpen(false);
        try {
            await api.post(`/api/payments/${approveId}/approve`);
            toast.success('Payment approved — wallet credited, notifications sent');
            await refreshPayments();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Approval failed');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id) => {
        setRejectId(id);
        setRejectReason('Invalid transaction ID');
        setRejectOpen(true);
    };

    const confirmReject = async () => {
        if (!rejectReason.trim()) return;
        setProcessingId(rejectId);
        setRejectOpen(false);
        try {
            await api.post(`/api/payments/${rejectId}/reject`, { reason: rejectReason.trim() });
            toast.success('Payment rejected — student notified');
            await refreshPayments();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Rejection failed');
        } finally {
            setProcessingId(null);
        }
    };

    // Batch 6: status slices arrive pre-filtered from the server; only the
    // fraud-duplicates view still narrows the current page client-side.
    const filteredPayments = useMemo(() => {
        if (filter === 'fraud_duplicates') {
            return payments.filter(p => duplicateTrxIds.has(p.transactionId));
        }
        return payments;
    }, [filter, payments, duplicateTrxIds]);

    const pendingCount = payments.filter(p => p.status === 'pending_verification').length;

    const totalPages = Math.ceil(total / limit);

    if (loading && payments.length === 0) {
        return (
            <div className="space-y-10">
                <header className="border-b border-border pb-6">
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-72" />
                </header>
                <div className="flex gap-2">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-8 w-24 rounded-lg" />)}
                </div>
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in-up duration-700">
            <DashboardPageHeader
                category="Financial Operations"
                title="Payment Verification"
                subtitle="Review and verify student payment submissions."
                action={pendingCount > 0 && (
                    <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                        <div className="relative flex size-2">
                            <span className="animate-ping absolute inline-flex size-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full size-2 bg-amber-500"></span>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                            {pendingCount} Action{pendingCount > 1 ? 's' : ''} Required
                        </span>
                    </div>
                )}
            />

            {/* Reconciliation Snapshot */}
            {reconciliation?.reconciliation && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 bg-card border border-border rounded-xl">
                        <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                            <Banknote className="size-3.5 text-primary" />
                            <span className="text-[10px] font-label font-semibold uppercase tracking-wider">Total Inbound</span>
                        </div>
                        <p className="text-lg md:text-xl font-heading font-black tabular-nums text-foreground">
                            ৳{(reconciliation?.reconciliation?.totalCollected ?? 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="p-4 bg-card border border-border rounded-xl">
                        <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                            <ShieldCheck className="size-3.5 text-emerald-500" />
                            <span className="text-[10px] font-label font-semibold uppercase tracking-wider">Escrow Held</span>
                        </div>
                        <p className="text-lg md:text-xl font-heading font-black tabular-nums text-foreground">
                            ৳{(reconciliation?.reconciliation?.heldInEscrow ?? 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="p-4 bg-card border border-border rounded-xl">
                        <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                            <CheckCircle2 className="size-3.5 text-blue-500" />
                            <span className="text-[10px] font-label font-semibold uppercase tracking-wider">Released to Tutors</span>
                        </div>
                        <p className="text-lg md:text-xl font-heading font-black tabular-nums text-foreground">
                            ৳{(reconciliation?.reconciliation?.releasedToTutors ?? 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="p-4 bg-card border border-border rounded-xl">
                        <div className="flex items-center gap-2 mb-1 text-muted-foreground">
                            <Clock className="size-3.5 text-amber-500" />
                            <span className="text-[10px] font-label font-semibold uppercase tracking-wider">Pending Payouts</span>
                        </div>
                        <p className="text-lg md:text-xl font-heading font-black tabular-nums text-foreground">
                            ৳{(reconciliation?.reconciliation?.pendingPayouts ?? 0).toLocaleString()}
                        </p>
                    </div>
                </div>
            )}

            {/* Fraud & Duplicate TrxID Sentinel */}
            {reconciliation?.duplicateTrxCount > 0 && (
                <div className="p-4 md:p-5 rounded-xl border border-destructive/30 bg-destructive/5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <div className="size-8 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center shrink-0">
                                <ShieldAlert className="size-4" />
                            </div>
                            <div>
                                <h3 className="text-xs md:text-sm font-heading font-bold text-destructive flex items-center gap-2">
                                    Fraud & Duplicate TrxID Sentinel
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-destructive/20 text-destructive">
                                        {reconciliation.duplicateTrxCount} Anomaly{reconciliation.duplicateTrxCount > 1 ? 'ies' : ''} Detected
                                    </span>
                                </h3>
                                <p className="text-[11px] text-muted-foreground">
                                    Multiple payments share identical transaction IDs (TrxID). Verify bank/MFS statements before approving.
                                </p>
                            </div>
                        </div>
                        <Button
                            size="sm"
                            variant={filter === 'fraud_duplicates' ? 'default' : 'destructive'}
                            onClick={() => setFilter(filter === 'fraud_duplicates' ? 'all' : 'fraud_duplicates')}
                            className="h-8 text-[10px] font-heading font-bold uppercase tracking-wider"
                        >
                            {filter === 'fraud_duplicates' ? 'Show All Payments' : 'Isolate Flagged Duplicates'}
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-2 border-t border-destructive/15">
                        {reconciliation.fraudAlerts.map(alert => (
                            <div key={alert.transactionId} className="flex items-center justify-between px-3 py-2 rounded-lg bg-background/80 border border-destructive/20 text-[11px]">
                                <span className="font-mono font-bold text-destructive">
                                    {alert.transactionId}
                                </span>
                                <span className="text-muted-foreground text-[10px]">
                                    {alert.count} submissions &middot; ৳{alert.totalAmount}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Matrix Filters */}
            <div className="flex flex-wrap bg-background p-1.5 rounded-lg gap-2 border border-border w-fit">
                {[
                    { id: 'pending_verification', label: 'Verify' },
                    { id: 'confirmed', label: 'Verified' },
                    { id: 'rejected', label: 'Rejected' },
                    { id: 'all', label: 'Universal' },
                    ...(reconciliation?.duplicateTrxCount > 0 ? [{ id: 'fraud_duplicates', label: `⚠️ Duplicates (${reconciliation.duplicateTrxCount})`, isAlert: true }] : [])
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`px-6 py-2.5 text-[9px] font-heading font-bold uppercase tracking-widest rounded-lg border transition-all duration-300 active:scale-[0.98] ${filter === tab.id
                            ? tab.isAlert
                                ? 'bg-destructive border-destructive text-destructive-foreground shadow-sm'
                                : 'bg-primary border-primary text-primary-foreground shadow-sm'
                            : tab.isAlert
                                ? 'text-destructive border-destructive/30 hover:bg-destructive/10'
                                : 'text-muted-foreground border-transparent hover:text-foreground hover:bg-muted'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <DataTable
                rowKey={(p) => p._id}
                data={filteredPayments}
                emptyState={
                    <EmptyState title="No transactions found" />
                }
                columns={[
                    {
                        key: 'createdAt',
                        label: 'Timestamp',
                        hideOn: 'lg',
                        render: (v) => new Date(v).toLocaleDateString([], { month: 'short', day: 'numeric' }),
                    },
                    {
                        key: 'studentEmail',
                        label: 'Source',
                        render: (v, row) => (
                            <>
                                <p className="text-xs md:text-sm font-bold text-foreground leading-tight">{(v || '').split('@')[0]}</p>
                                <p className="text-[9px] md:text-[10px] text-muted-foreground/40 font-bold mt-1 tabular-nums tracking-widest">{row.senderNumber}</p>
                            </>
                        ),
                    },
                    {
                        key: 'tutorName',
                        label: 'Tutor',
                        hideOn: 'md',
                        render: (v) => <p className="text-sm font-bold text-foreground">{v || '—'}</p>,
                    },
                    {
                        key: 'paymentMethod',
                        label: 'Method',
                        render: (v) => {
                            const method = PAYMENT_METHOD_LABELS[v] || { name: v };
                            const Icon = METHOD_ICONS[v];
                            return (
                                <div className="flex items-center gap-2">
                                    {Icon ? <Icon /> : null}
                                    <span className="text-[9px] md:text-[10px] font-label font-semibold text-foreground uppercase tracking-widest">{(method.name || '').split(' ')[0]}</span>
                                </div>
                            );
                        },
                    },
                    {
                        key: 'transactionId',
                        label: 'Reference',
                        hideOn: 'xl',
                        align: 'center',
                        render: (v) => {
                            const isDup = duplicateTrxIds.has(v);
                            return (
                                <div className="flex flex-col items-center gap-0.5">
                                    <span className={cn(
                                        "rounded-lg border px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest",
                                        isDup
                                            ? "border-destructive/40 text-destructive bg-destructive/10"
                                            : "border-primary/20 text-primary bg-primary/10"
                                    )}>
                                        {v}
                                    </span>
                                    {isDup && (
                                        <span className="text-[8px] font-mono font-bold text-destructive flex items-center gap-0.5">
                                            <ShieldAlert className="size-2.5" /> DUPLICATE
                                        </span>
                                    )}
                                </div>
                            );
                        },
                    },
                    {
                        key: 'grossAmount',
                        label: 'Amount',
                        render: (v) => <p className="text-xs md:text-sm font-heading font-black text-foreground tabular-nums italic">৳{v}</p>,
                    },
                    {
                        key: 'status',
                        label: 'Status',
                        render: (v) => (
                            <StatusBadge status={v} withDot size="xs" />
                        ),
                    },
                    {
                        key: '_id',
                        label: 'Ops',
                        align: 'right',
                        render: (v, payment) => {
                            const isPending = payment.status === 'pending_verification';
                            const busy = processingId === payment._id;

                            const menuItems = [
                                {
                                    label: 'Copy TrxID',
                                    onSelect: () => {
                                        if (payment.transactionId) {
                                            navigator.clipboard.writeText(payment.transactionId);
                                            toast.success('Copied TrxID');
                                        }
                                    },
                                },
                            ];

                            if (isPending) {
                                menuItems.push({
                                    label: 'Reject Payment',
                                    destructive: true,
                                    onSelect: () => handleReject(payment._id),
                                });
                            }

                            return (
                                <div className="flex items-center justify-end gap-2">
                                    {isPending && (
                                        <button
                                            onClick={() => handleVerify(payment._id)}
                                            disabled={busy}
                                            className="h-8 px-3 rounded-lg bg-emerald-600 text-white text-[10px] font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                                        >
                                            {busy ? 'Verifying...' : 'Verify'}
                                        </button>
                                    )}
                                    <ActionMenu
                                        items={menuItems}
                                        ariaLabel={`Payment actions for ${payment.transactionId || payment._id}`}
                                    />
                                </div>
                            );
                        },
                    },
                ]}
            />

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                    <p className="text-xs text-muted-foreground">
                        Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="rounded-none h-8"
                        >
                            <ChevronLeft size={14} />
                        </Button>
                        <span className="text-xs font-bold text-muted-foreground px-2">{page}/{totalPages}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="rounded-none h-8"
                        >
                            <ChevronRight size={14} />
                        </Button>
                    </div>
                </div>
            )}

            {/* Approve Payment Dialog */}
            <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
                <DialogContent className="sm:max-w-md bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-heading font-bold uppercase tracking-wider">Approve Payment</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground py-4">This will apply commission and credit the tutor's wallet. Continue?</p>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setApproveOpen(false)} className="rounded-none">Cancel</Button>
                        <Button onClick={confirmApprove} className="rounded-none">Approve</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject Payment Dialog */}
            <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                <DialogContent className="sm:max-w-md bg-card">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-heading font-bold uppercase tracking-wider">Reject Payment</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Label className="text-xs font-bold text-muted-foreground">Reason (shown to student)</Label>
                        <Input
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="h-12 rounded-none border-border"
                            placeholder="Enter rejection reason..."
                            autoFocus
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectOpen(false)} className="rounded-none">Cancel</Button>
                        <Button variant="destructive" onClick={confirmReject} className="rounded-none" disabled={!rejectReason.trim()}>Reject</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DashPayments;
