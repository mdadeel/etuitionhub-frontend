import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  User,
  Pause,
  Play,
  CheckCircle,
  Clock,
  BookOpen,
  Settings,
  ArrowRight,
  CreditCard,
  Video,
} from 'lucide-react';
import { StatusBadge, ActionMenu, ConfirmDialog } from '@/components/ui';
import SessionLogModal from './SessionLogModal';
import ConnectionPrivacySettings from '../Connections/ConnectionPrivacySettings';

const ActiveRelationshipCard = ({ connection, onUpdate }) => {
  const { dbUser } = useAuth();
  const [actionLoading, setActionLoading] = useState(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const currentUserId = dbUser?._id;
  const isTutor = currentUserId === connection.tutorId?._id;
  const other = isTutor ? connection.studentId : connection.tutorId;

  const displayName = other?.displayName || 'Unknown';
  const photoURL = other?.photoURL;

  const handleAction = async (endpoint, successMsg, actionKey) => {
    setActionLoading(actionKey);
    try {
      await api.put(`/api/connections/${connection._id}${endpoint}`);
      toast.success(successMsg);
      onUpdate?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleConfirmEnd = async () => {
    setShowEndConfirm(false);
    await handleAction('/complete', 'Connection ended', 'complete');
  };

  const isActive = connection.relationshipStatus === 'active';
  const isPaused = connection.relationshipStatus === 'paused';
  const isEnded = connection.relationshipStatus === 'completed';
  const isWaitingPayment = connection.relationshipStatus === 'waiting_for_payment';
  const isScheduled = connection.relationshipStatus === 'scheduled';

  // Tier 2 Action Menu items
  const menuItems = [];
  if (isTutor && !isEnded) {
    menuItems.push({
      label: 'Log Completed Session',
      icon: BookOpen,
      onSelect: () => setShowLogModal(true),
    });
  }
  menuItems.push({
    label: showPrivacy ? 'Hide Privacy Settings' : 'Connection Privacy',
    icon: Settings,
    onSelect: () => setShowPrivacy(!showPrivacy),
  });
  if (isActive) {
    menuItems.push({
      label: 'Pause Tutoring',
      icon: Pause,
      disabled: actionLoading !== null,
      onSelect: () => handleAction('/pause', 'Relationship paused', 'pause'),
    });
  }
  if (isPaused) {
    menuItems.push({
      label: 'Resume Tutoring',
      icon: Play,
      disabled: actionLoading !== null,
      onSelect: () => handleAction('/resume', 'Relationship resumed', 'resume'),
    });
  }
  if (!isEnded) {
    menuItems.push({
      label: 'End Tutoring Relationship',
      icon: CheckCircle,
      destructive: true,
      disabled: actionLoading !== null,
      onSelect: () => setShowEndConfirm(true),
    });
  }

  return (
    <div className="bg-card border border-border rounded-xl p-3.5 sm:p-4 hover:border-primary/20 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <Avatar size="sm" className="size-9 sm:size-10 rounded-full shrink-0">
            <AvatarImage src={photoURL} alt={displayName} />
            <AvatarFallback className="rounded-full">
              <User className="size-4 sm:size-5 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-sm sm:text-base text-foreground">{displayName}</h4>
              <StatusBadge status={connection.relationshipStatus} withDot />
            </div>

            {connection.proposedDetails?.subject && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                <BookOpen className="size-3.5 inline mr-1.5" />
                {connection.proposedDetails.subject}
              </p>
            )}

            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
              {connection.agreedRate && (
                <span className="tabular-nums font-medium text-foreground">৳{connection.agreedRate.toLocaleString()}/month</span>
              )}
              {connection.sessionsPerMonth && (
                <span>{connection.sessionsPerMonth} sessions/mo</span>
              )}
              {connection.billingStartDate && (
                <span>Billing from {new Date(connection.billingStartDate).toLocaleDateString()}</span>
              )}
              {isPaused && connection.pausedAt && (
                <span className="flex items-center gap-1 text-warning">
                  <Clock className="size-3" /> Paused {new Date(connection.pausedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tier 1 Primary Contextual CTA & Tier 2 Overflow ActionMenu */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
          {isWaitingPayment && (
            <Link
              to={`/checkout/${connection._id}?basis=connection`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors shrink-0"
            >
              <CreditCard className="size-3.5" />
              <span>Pay Tutoring Fee</span>
              <ArrowRight className="size-3.5" />
            </Link>
          )}

          {(isActive || isScheduled) && (
            <Link
              to={`/session/${connection.currentSessionId || connection._id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs transition-colors shrink-0"
            >
              <Video className="size-3.5" />
              <span>Join Classroom</span>
              <ArrowRight className="size-3.5" />
            </Link>
          )}

          {menuItems.length > 0 && (
            <ActionMenu
              items={menuItems}
              ariaLabel={`Actions for ${displayName}`}
            />
          )}
        </div>
      </div>

      {showPrivacy && (
        <div className="mt-4 pt-4 border-t border-border">
          <ConnectionPrivacySettings
            connectionId={connection._id}
            onClose={() => setShowPrivacy(false)}
          />
        </div>
      )}

      <SessionLogModal
        connectionId={connection._id}
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        onLogged={() => { setShowLogModal(false); onUpdate?.(); }}
      />

      <ConfirmDialog
        open={showEndConfirm}
        onOpenChange={setShowEndConfirm}
        title="End Tutoring Relationship"
        description={`Are you sure you want to end your active tutoring relationship with ${displayName}? This will complete the connection.`}
        confirmText="End Relationship"
        variant="destructive"
        loading={actionLoading === 'complete'}
        onConfirm={handleConfirmEnd}
      />
    </div>
  );
};

export default ActiveRelationshipCard;
