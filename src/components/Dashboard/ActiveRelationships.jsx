import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useConnectionsQuery } from '@/hooks/queries/useStudentQuery';
import { Loader2, UserX } from 'lucide-react';
import ActiveRelationshipCard from './ActiveRelationshipCard';
import { PageHeader, Tabs, TabsList, TabsTrigger, EmptyState } from '@/components/ui';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'waiting_for_payment', label: 'Awaiting Payment' },
  { key: 'paused', label: 'Paused' },
  { key: 'completed', label: 'Completed' },
];

const ActiveRelationships = () => {
  const queryClient = useQueryClient();
  const { data: connections = [], isLoading: loading } = useConnectionsQuery('accepted');
  const [tab, setTab] = useState('all');

  const handleUpdate = () => {
    queryClient.invalidateQueries({ queryKey: ['connections', 'accepted'] });
  };

  const filtered = tab === 'all'
    ? connections
    : connections.filter(c => c.relationshipStatus === tab);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <PageHeader
        title="Active Relationships"
        subtitle="Manage active study partnerships, session schedules, and tuition fee settlements."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Relationships' },
        ]}
      />

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full sm:w-auto">
          {TABS.map(t => {
            const count = t.key === 'all'
              ? connections.length
              : connections.filter(c => c.relationshipStatus === t.key).length;
            return (
              <TabsTrigger key={t.key} value={t.key} count={count > 0 ? count : undefined}>
                {t.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserX}
          title={tab === 'all' ? 'No relationships yet' : `No ${tab.replace(/_/g, ' ')} relationships`}
          description="Start by finding a verified tutor or posting a tuition requirement."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(conn => (
            <ActiveRelationshipCard
              key={conn._id}
              connection={conn}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ActiveRelationships;
