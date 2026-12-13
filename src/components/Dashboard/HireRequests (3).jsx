import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useHireRequestsQuery } from '@/hooks/queries/useStudentQuery';
import { Loader2, Check, X, Send, Inbox, User, Mail, ArrowRightLeft, Eye, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { StatusBadge, ActionMenu, PageHeader, Tabs, TabsList, TabsTrigger } from '@/components/ui';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardPageHeader from '@/components/shared/DashboardPageHeader';
import ImportantMails from './ImportantMails';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAppMutation } from '../../hooks/queries/useAppMutation';

const HireRequests = () => {
  const queryClient = useQueryClient();
  // Batch 7: tab in URL for deep-linking; the query key already follows the
  // tab, so only the active tab ever fetches.
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = ['inbox', 'sent', 'important'].includes(searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'inbox';
  const [tab, setTab] = useState(initialTab);
  const changeTab = (next) => {
    setTab(next);
    setSearchParams(next === 'inbox' ? {} : { tab: next }, { replace: true });
  };
  const { data: requests = [], isLoading: loading } = useHireRequestsQuery(tab);

  const [counterModal, setCounterModal] = useState({ open: false, requestId: null, originalRate: 0 });
  const [counterRate, setCounterRate] = useState('');
  const [counterMessage, setCounterMessage] = useState('');
  const navigate = useNavigate();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const invalidateHireRequests = () => {
    queryClient.invalidateQueries({ queryKey: ['hire-requests'] });
  };

  const acceptMutation = useAppMutation({
    mutationFn: (id) => api.patch(`/api/hire-requests/${id}/accept`),
    successMessage: 'Request accepted — connection created',
    onSuccess: invalidateHireRequests,
  });

  const declineMutation = useAppMutation({
    mutationFn: (id) => api.patch(`/api/hire-requests/${id}/decline`),
    successMessage: 'Request declined',
    onSuccess: invalidateHireRequests,
  });

  const counterMutation = useAppMutation({
    mutationFn: ({ requestId, rate, message }) =>
      api.patch(`/api/hire-requests/${requestId}/counter`, { counterRate: rate, counterMessage: message }),
    successMessage: 'Counter-offer sent',
    onSuccess: () => {
      invalidateHireRequests();
      setCounterModal({ open: false, requestId: null, originalRate: 0 });
      setCounterRate('');
      setCounterMessage('');
    },
  });

  const cancelMutation = useAppMutation({
    mutationFn: (id) => api.delete(`/api/hire-requests/${id}`),
    successMessage: 'Request cancelled',
    onSuccess: invalidateHireRequests,
  });

  const handleCounter = () => {
    if (!counterRate || Number(counterRate) <= 0) {
      toast.error('Please enter a valid counter rate');
      return;
    }
    counterMutation.mutate({ requestId: counterModal.requestId, rate: Number(counterRate), message: counterMessage });
  };

  const handleAccept = (id) => acceptMutation.mutate(id);
  const handleDecline = (id) => declineMutation.mutate(id);
  const handleCancel = (id) => cancelMutation.mutate(id);

  const handleViewProfile = (req) => {
    const otherUser = tab === 'inbox' ? req.fromUserId : req.toUserId;
    if (otherUser?._id) {
      navigate(`/tutor/${otherUser._id}`);
    }
  };

  const getTimeRemaining = (expiresAt) => {
    if (!expiresAt) return null;
    const diff = new Date(expiresAt).getTime() - now;
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    if (days > 0) return `${days}d ${hrs}h left`;
    if (hrs > 0) return `${hrs}h ${mins}m left`;
    return `${mins}m left`;
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <PageHeader
        title="Hire Requests"
        subtitle="Manage incoming and outgoing tutoring requests and negotiable rate proposals."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Hire Requests' },
        ]}
      />

      {/* Tabs */}
      <Tabs value={tab} onValueChange={changeTab}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="inbox">
            <Inbox className="size-4 mr-1.5" />
            Incoming
          </TabsTrigger>
          <TabsTrigger value="sent">
            <Send className="size-4 mr-1.5" />
            Sent
          </TabsTrigger>
          <TabsTrigger value="important">
            <Mail className="size-4 mr-1.5" />
            Important Inbox
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Content */}
      {tab === 'important' ? (
        <ImportantMails />
      ) : loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-20">
          <Mail className="size-12 text-muted-foreground/40 mx-auto mb-4" />
          <p className="text-muted-foreground">No {tab} requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map(req => {
            const otherUser = tab === 'inbox' ? req.fromUserId : req.toUserId;
            const displayName = otherUser?.displayName || 'Unknown';
            const photoURL = otherUser?.photoURL;
            const isPending = req.status === 'pending';
            const isCountered = req.status === 'countered';
            const canAct = (tab === 'inbox' && isPending) || (tab === 'sent' && isCountered);

            return (
              <div key={req._id} className="bg-card border border-border rounded-xl p-4 hover:border-primary/20 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {photoURL ? (
                      <img src={photoURL} alt="" className="size-10 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="size-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="size-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium text-foreground">{displayName}</h4>
                        <StatusBadge status={req.status} withDot size="xs" />
                        {(isPending || isCountered) && req.expiresAt && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Clock className="size-3" /> {getTimeRemaining(req.expiresAt)}
                          </span>
                        )}
                      </div>

                      {req.subjects && req.subjects.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {req.subjects.map((s, i) => (
                            <span key={i} className="px-2 py-0.5 bg-muted text-xs text-muted-foreground rounded">{s}</span>
                          ))}
                        </div>
                      )}

                      <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{req.message}</p>

                      {req.preferredSlot && (
                        <p className="text-xs text-foreground mt-1 flex items-center gap-1">
                          <Clock className="size-3 text-primary" /> Requested slot: {req.preferredSlot}
                        </p>
                      )}

                      {req.proposedRate && !isCountered && (
                        <p className="text-xs text-foreground mt-1">Proposed: ৳{req.proposedRate.toLocaleString()}/mo</p>
                      )}

                      {isCountered && (
                        <div className="mt-2 p-2 bg-warning/10 border border-warning/20 rounded-lg">
                          <p className="text-xs font-medium text-warning">
                            Original offer: ৳{req.proposedRate?.toLocaleString()} → Counter: ৳{req.counterRate?.toLocaleString()}/mo
                          </p>
                          {req.counterMessage && (
                            <p className="text-xs text-muted-foreground mt-1 italic">"{req.counterMessage}"</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const menuItems = [
                      {
                        label: 'View Profile',
                        icon: Eye,
                        onSelect: () => handleViewProfile(req),
                      },
                    ];

                    if (canAct) {
                      menuItems.push({
                        label: 'Propose Counter-Offer',
                        icon: ArrowRightLeft,
                        onSelect: () => setCounterModal({ open: true, requestId: req._id, originalRate: isCountered ? req.counterRate : req.proposedRate }),
                      });
                      menuItems.push({
                        label: 'Decline Request',
                        icon: X,
                        destructive: true,
                        onSelect: () => handleDecline(req._id),
                      });
                    }

                    if (tab === 'sent' && (isPending || isCountered)) {
                      menuItems.push({
                        label: 'Cancel Request',
                        icon: X,
                        destructive: true,
                        onSelect: () => handleCancel(req._id),
                      });
                    }

                    return (
                      <div className="flex items-center gap-2 shrink-0">
                        {canAct && (
                          <button
                            onClick={() => handleAccept(req._id)}
                            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="size-3.5" />
                            <span>Accept</span>
                          </button>
                        )}
                        <ActionMenu
                          items={menuItems}
                          ariaLabel={`Actions for request from ${displayName}`}
                        />
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {/* Counter-Offer Modal */}
      <Dialog open={counterModal.open} onOpenChange={(open) => {
        if (!open) {
          setCounterModal({ open: false, requestId: null, originalRate: 0 });
          setCounterRate('');
          setCounterMessage('');
        }
      }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Counter Offer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Original offer: ৳{counterModal.originalRate?.toLocaleString()}/mo
            </p>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Your counter rate (৳)</label>
              <input
                type="number"
                value={counterRate}
                onChange={(e) => setCounterRate(e.target.value)}
                placeholder="e.g. 6000"
                className="w-full bg-background border border-border rounded-xl p-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Message (optional)</label>
              <textarea
                value={counterMessage}
                onChange={(e) => setCounterMessage(e.target.value)}
                placeholder="I can do ৳6,000 given the distance..."
                maxLength={500}
                className="w-full h-20 bg-background border border-border rounded-xl p-3 text-sm text-foreground resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setCounterModal({ open: false, requestId: null, originalRate: 0 });
              setCounterRate('');
              setCounterMessage('');
            }}>Cancel</Button>
            <Button onClick={handleCounter} disabled={counterMutation.isPending || !counterRate}>
              {counterMutation.isPending ? 'Sending…' : 'Send Counter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HireRequests;
