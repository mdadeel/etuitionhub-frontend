import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate, Navigate } from "react-router-dom"
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { useAuth } from "../contexts/AuthContext"
import api from '../services/api';
import { getClientConfig } from '../config/clientConfig';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import {
    ArrowLeft,
    ShieldCheck,
    Database,
    Send,
    AlertCircle,
    Upload,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import SEO from '@/components/shared/SEO';

const PAYMENT_METHODS = [
    { id: 'bkash_pg', name: 'bKash Gateway', color: 'bg-primary', badge: 'Instant' },
    { id: 'sslcommerz', name: 'SSLCommerz (Cards/Banking)', color: 'bg-primary', badge: 'Instant' },
    { id: 'bkash', name: 'bKash Manual', color: 'bg-primary', badge: 'Manual' },
    { id: 'nagad', name: 'Nagad Manual', color: 'bg-warning', badge: 'Manual' },
    { id: 'rocket', name: 'Rocket', color: 'bg-secondary', badge: 'Manual' },
    { id: 'bank', name: 'Bank Transfer', color: 'bg-primary', badge: 'Manual' }
];

const isInstantMethod = (methodId) => ['bkash_pg', 'sslcommerz'].includes(methodId);
const isDemoMethod = (methodId) => ['bkash', 'nagad', 'rocket'].includes(methodId);

// Whether the backend runs in payments demo mode (PAYMENTS_DEMO_MODE=true).
// Off by default — production manual payments are verified by an admin, so the
// "auto-verified for testing" banner must NOT show there.
let paymentsDemoModePromise = null;
const getPaymentsDemoMode = () => {
  if (!paymentsDemoModePromise) {
    paymentsDemoModePromise = getClientConfig()
      .then((cfg) => !!(cfg?.payments?.demoMode))
      .catch(() => false); // config failure → assume production, no demo banner
  }
  return paymentsDemoModePromise;
};

/**
 * Checkout Page
 * Refactored to "Technical Emerald Minimalism"
 */
const Checkout = () => {
    const { id } = useParams();
    const { user, dbUser, loading: authLoading } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const role = dbUser?.role?.toLowerCase();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [application, setApplication] = useState(null);

    const [formData, setFormData] = useState({
        paymentMethod: 'bkash_pg',
        transactionId: '',
        senderNumber: '',
        notes: ''
    });
    const [screenshotFile, setScreenshotFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(null); // null = not uploading
    const [demoMode, setDemoMode] = useState(false);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        if (!dirty || submitting) return;
        const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [dirty, submitting]);

    useEffect(() => {
        let active = true;
        getPaymentsDemoMode().then((demo) => {
            if (active) setDemoMode(demo);
        });
        return () => { active = false; };
    }, []);

    const fetchApplication = async () => {
        try {
            setLoading(true);
            setError(null);
            try {
                const response = await api.get(`/api/applications/${id}`);
                setApplication(response.data);
                setLoading(false);
                return;
            } catch (appErr) {
                if (appErr.response?.status !== 404) throw appErr;
            }

            // Fallback: try fetching connection for direct-hire checkout
            const connRes = await api.get(`/api/connections/${id}`);
            const conn = connRes.data;
            if (conn) {
                const expectedSalary = conn.proposedDetails?.fee?.amount || conn.agreedRate || 0;
                setApplication({
                    _id: conn._id,
                    isConnection: true,
                    expectedSalary,
                    tutorEmail: conn.tutorId?.email || '',
                    tutorName: conn.tutorId?.displayName || 'Tutor',
                    tutorId: conn.tutorId?._id || conn.tutorId,
                    studentEmail: conn.studentId?.email || user?.email,
                    tuitionId: {
                        title: conn.proposedDetails?.subject ? `${conn.proposedDetails.subject} Tuition` : 'Direct Tutoring Connection',
                        class: conn.proposedDetails?.schedule?.frequency || 'Direct Hire',
                        subject: conn.proposedDetails?.subject || 'All Subjects'
                    }
                });
                setLoading(false);
                return;
            }
            throw new Error('Target not found');
        } catch (_err) {
            setError(t('checkout.error_load'));
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!id || !user?.email) {
            toast.error(t('checkout.error_session'));
            navigate('/dashboard');
            return;
        }
        fetchApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, user]);

     const handleChange = (e) => {
         setFormData(prev => ({
             ...prev,
             [e.target.name]: e.target.value
         }));
         setDirty(true);
     };

     const handleScreenshotChange = (e) => {
         const file = e.target.files?.[0];
         if (!file) return;
         if (file.size > 5 * 1024 * 1024) {
             toast.error(t('checkout.error_screenshot_size'));
             return;
         }
         if (!file.type.startsWith('image/')) {
             toast.error(t('checkout.error_screenshot_type'));
             return;
         }
         setScreenshotFile(file);
         setDirty(true);
     };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const isInstant = isInstantMethod(formData.paymentMethod);
        if (!isInstant) {
            if (!formData.transactionId.trim()) {
                toast.error(t('checkout.error_tx_required'));
                return;
            }
            if (!formData.senderNumber.trim()) {
                toast.error(t('checkout.error_sender_required'));
                return;
            }
        }

        setSubmitting(true);
        try {
            const paymentData = {
                applicationId: application?.isConnection ? undefined : id,
                connectionId: application?.isConnection ? id : undefined,
                studentEmail: user.email,
                tutorEmail: application?.tutorEmail,
                tutorName: application?.tutorName,
                amount: application?.expectedSalary,
                paymentMethod: formData.paymentMethod,
                transactionId: isInstant ? `PENDING_${Date.now()}` : formData.transactionId.trim(),
                senderNumber: isInstant ? (user?.phoneNumber || 'InstantGateway') : formData.senderNumber.trim(),
                notes: formData.notes.trim(),
                status: isInstant ? 'pending' : 'pending_verification'
            };

            const response = await api.post('/api/payments/manual', paymentData);

            if (response.status === 201) {
                const paymentId = response.data?._id || response.data?.id;

                // Upload screenshot if selected
                if (screenshotFile && paymentId) {
                    const fd = new FormData();
                    fd.append('screenshot', screenshotFile);
                    fd.append('paymentId', paymentId);
                    setUploadProgress(0);
                    try {
                        await api.post('/api/upload/payment-screenshot', fd, {
                            headers: { 'Content-Type': 'multipart/form-data' },
                            onUploadProgress: (e) => {
                                if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100));
                            },
                        });
                    } catch {
                        toast.error(t('checkout.upload_failed') || 'Screenshot upload failed — your payment was still submitted.');
                    } finally {
                        setUploadProgress(null);
                    }
                }

                toast.success(t('checkout.success_submitted'));
                setDirty(false);
                navigate(paymentId ? `/payment-success?payment_id=${paymentId}` : '/payment-success');
            }
        } catch (error) {
            const errorMessage = error.response?.data?.error || t('checkout.error_submit');
            toast.error(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    if (authLoading) return <LoadingSpinner />;
    if (!user) return <Navigate to="/login" replace />;
    if (role === "tutor") return <Navigate to="/dashboard" replace />;

    if (loading && !application) return <LoadingSpinner />;

    if (error && !application) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8 selection:bg-primary/30 selection:text-primary">
                <div className="max-w-md w-full text-center border border-border rounded-md p-6 sm:p-8 bg-card shadow-sm">
                    <AlertCircle size={36} className="text-destructive mx-auto mb-4" aria-hidden="true" />
                    <p className="text-xs font-semibold uppercase tracking-wider text-destructive mb-2">{t('checkout.system_alert')}</p>
                    <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight mb-6">{error?.message || error}</h2>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <Button onClick={() => navigate('/dashboard')} variant="outline" className="flex-1 h-10 rounded-md text-xs font-semibold">{t('checkout.return_to_management')}</Button>
                        <Button onClick={fetchApplication} className="flex-1 h-10 rounded-md text-xs font-semibold">{t('checkout.retry_sync')}</Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen py-8 md:py-12 px-4 md:px-6">
          <SEO title="Checkout | eTuitionBD" noIndex />

            <div className="max-w-5xl mx-auto">
                <header className="mb-8 border-b border-border pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">{t('checkout.transaction_infra')}</span>
                        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight mt-1">{t('checkout.title')}</h1>
                        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{t('checkout.subtitle')}</p>
                    </div>
                    <Button variant="ghost" onClick={() => navigate(-1)} className="text-xs font-semibold text-muted-foreground hover:text-foreground h-auto p-0 hover:bg-transparent self-start sm:self-auto">
                        <ArrowLeft size={14} className="mr-1.5" /> {t('checkout.abort')}
                    </Button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Payment Form */}
                    <div className="lg:col-span-7 bg-card border border-border rounded-md p-5 sm:p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Payment Method Selection */}
                            <div className="space-y-3">
                                <Label className="text-xs font-semibold text-foreground">{t('checkout.payment_protocol')}</Label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {PAYMENT_METHODS.map(method => {
                                        const isSelected = formData.paymentMethod === method.id;
                                        const isInstant = isInstantMethod(method.id);
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                aria-pressed={isSelected}
                                                onClick={() => { setFormData(prev => ({ ...prev, paymentMethod: method.id })); setDirty(true); }}
                                                className={`p-3.5 border rounded-md text-left transition-colors ${isSelected
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                                                    : 'border-border bg-background hover:border-primary/40'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <span className={`size-2.5 rounded-full shrink-0 ${method.color}`} aria-hidden="true" />
                                                        <span className={`text-xs font-semibold truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                                                            {method.name}
                                                        </span>
                                                    </div>
                                                    {method.badge && (
                                                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-sm shrink-0 ${isInstant
                                                            ? 'bg-primary/10 text-primary'
                                                            : 'bg-muted text-muted-foreground'
                                                            }`}>
                                                            {isInstant ? method.badge : t('checkout.manual_badge')}
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                                {demoMode && isDemoMethod(formData.paymentMethod) && (
                                    <div className="bg-warning/10 border border-warning/20 rounded-md p-4">
                                        <div className="flex items-center gap-2 text-foreground">
                                            <AlertCircle className="size-4 text-warning shrink-0" aria-hidden="true" />
                                            <span className="text-xs font-semibold">{t('checkout.demo_mode')}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                            {t('checkout.demo_desc')}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="checkout-tx-id" className="text-xs font-semibold text-foreground">{t('checkout.transaction_hash')}</Label>
                                    <Input
                                        id="checkout-tx-id"
                                        type="text"
                                        name="transactionId"
                                        value={formData.transactionId}
                                        onChange={handleChange}
                                        className="h-11 rounded-md border-border bg-background font-mono text-xs font-semibold text-foreground focus-visible:ring-primary uppercase tracking-wider tabular-nums"
                                        placeholder={t('checkout.tx_placeholder')}
                                        required={!isInstantMethod(formData.paymentMethod)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="checkout-sender-number" className="text-xs font-semibold text-foreground">{t('checkout.origin_phone')}</Label>
                                    <Input
                                        id="checkout-sender-number"
                                        type="text"
                                        name="senderNumber"
                                        value={formData.senderNumber}
                                        onChange={handleChange}
                                        className="h-11 rounded-md border-border bg-background text-sm font-medium focus-visible:ring-primary tabular-nums"
                                        placeholder="01XXXXXXXXX"
                                        required={!isInstantMethod(formData.paymentMethod)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="checkout-notes" className="text-xs font-semibold text-foreground">{t('checkout.additional_params')}</Label>
                                <Textarea
                                    id="checkout-notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    className="min-h-[100px] rounded-md border-border bg-background focus-visible:ring-primary resize-none p-3 text-sm"
                                    placeholder={t('checkout.notes_placeholder')}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="checkout-screenshot" className="text-xs font-semibold text-foreground">{t('checkout.screenshot_label')}</Label>
                                <div className="border border-dashed border-border rounded-md bg-muted/20 p-4 sm:p-5 hover:border-primary/40 transition-colors">
                                    <label htmlFor="checkout-screenshot" className="flex items-center gap-3 cursor-pointer">
                                        <Upload size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
                                        <span className="text-xs font-medium text-muted-foreground truncate">
                                            {screenshotFile ? screenshotFile.name : t('checkout.click_to_upload')}
                                        </span>
                                        <input
                                            id="checkout-screenshot"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleScreenshotChange}
                                            className="hidden"
                                        />
                                    </label>
                                    {screenshotFile && (
                                        <div className="mt-3 flex flex-col gap-2 text-xs">
                                            <div className="flex items-center gap-2 text-success tabular-nums">
                                                <CheckCircle2 size={14} className="shrink-0" aria-hidden="true" />
                                                <span className="truncate">{screenshotFile.name} ({(screenshotFile.size / 1024).toFixed(0)} KB)</span>
                                            </div>
                                            {uploadProgress !== null && (
                                                <div className="space-y-1">
                                                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-primary rounded-full transition-all duration-200"
                                                            style={{ width: `${uploadProgress}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-muted-foreground tabular-nums">Uploading… {uploadProgress}%</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-border space-y-4">
                                <div className="p-4 rounded-md border border-primary/20 bg-primary/5 text-xs text-muted-foreground leading-relaxed">
                                    <div className="flex items-center gap-2 font-semibold text-foreground mb-1">
                                        <ShieldCheck size={16} className="text-primary shrink-0" aria-hidden="true" />
                                        <span>{t('checkout.safepay_guarantee_title')}</span>
                                    </div>
                                    <p>
                                        {t('checkout.safepay_guarantee_desc')}{' '}
                                        <Link to="/terms#refunds" className="text-primary font-semibold hover:underline">
                                            {t('checkout.refund_terms_link')}
                                        </Link>.
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-11 sm:h-12 rounded-md text-sm font-semibold flex items-center justify-center gap-2"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <div className="size-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            {t('checkout.submit_btn')} <Send size={16} aria-hidden="true" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:col-span-5">
                        <div className="bg-card border border-border rounded-md shadow-sm lg:sticky lg:top-24 overflow-hidden">
                            <div className="p-5 sm:p-6 border-b border-border bg-muted/20">
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-2">
                                    <Database size={14} className="text-primary shrink-0" aria-hidden="true" /> {t('checkout.yield_summary')}
                                </h3>
                            </div>

                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">{t('checkout.specialist_entity')}</p>
                                    <p className="text-sm font-semibold text-foreground">{application?.tutorName}</p>
                                </div>

                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">{t('checkout.reference_node')}</p>
                                    <p className="text-xs font-mono font-semibold text-primary uppercase tracking-wider tabular-nums">#{id?.slice(-12).toUpperCase()}</p>
                                </div>

                                <div className="pt-5 border-t border-border">
                                    <p className="text-xs font-medium text-muted-foreground mb-1.5">{t('checkout.total_yield')}</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-primary tabular-nums tracking-tight leading-none">
                                        ৳{Number(application?.expectedSalary || 0).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2">{t('checkout.monthly_honorarium')}</p>
                                </div>
                            </div>

                            <div className="p-4 sm:p-5 bg-primary/5 border-t border-border flex items-start gap-3">
                                <div className="size-8 rounded-md bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                    <ShieldCheck size={16} aria-hidden="true" />
                                </div>
                                <p className="text-xs text-foreground/90 leading-relaxed">
                                    {t('checkout.verification_protocol')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
