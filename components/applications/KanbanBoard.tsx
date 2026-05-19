'use client';

import { useState } from 'react';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { KanbanCard } from './KanbanCard';
import type { JobApplication, ApplicationStatus } from '@/lib/types/job';

const COLUMNS: { id: ApplicationStatus; label: string; color: string }[] = [
  { id: 'interested',   label: 'Interested',   color: 'var(--muted)' },
  { id: 'applied',      label: 'Applied',      color: 'var(--info)' },
  { id: 'interviewing', label: 'Interviewing', color: 'var(--warn)' },
  { id: 'offered',      label: 'Offered',      color: 'var(--success)' },
  { id: 'rejected',     label: 'Rejected',     color: 'var(--danger)' },
];

interface KanbanBoardProps {
  applications: JobApplication[];
  onStatusChange: (appId: number, jobId: string, newStatus: ApplicationStatus) => void;
  onCardClick: (app: JobApplication) => void;
}

export function KanbanBoard({ applications, onStatusChange, onCardClick }: KanbanBoardProps) {
  const byStatus = COLUMNS.reduce<Record<string, JobApplication[]>>((acc, col) => {
    acc[col.id] = applications.filter((a) => a.status === col.id);
    return acc;
  }, {});

  function onDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const app = applications.find((a) => String(a.id) === draggableId);
    if (!app) return;

    onStatusChange(app.id, app.job.id, destination.droppableId as ApplicationStatus);
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(220px, 1fr))',
          gap: 14,
          alignItems: 'flex-start',
        }}
      >
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            apps={byStatus[col.id] ?? []}
            onCardClick={onCardClick}
          />
        ))}
      </div>
    </DragDropContext>
  );
}

function KanbanColumn({
  column,
  apps,
  onCardClick,
}: {
  column: (typeof COLUMNS)[number];
  apps: JobApplication[];
  onCardClick: (app: JobApplication) => void;
}) {
  return (
    <Droppable droppableId={column.id}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          style={{
            background: snapshot.isDraggingOver ? 'var(--accent-soft)' : 'var(--surface-2)',
            borderRadius: 14, padding: 10, minHeight: 200,
            transition: 'background .15s',
            border: `1px dashed ${snapshot.isDraggingOver ? 'var(--accent)' : 'transparent'}`,
          }}
        >
          {/* Column header */}
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '4px 8px 10px',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: column.color }} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>{column.label}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                {apps.length}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {apps.map((app, i) => (
              <KanbanCard key={app.id} app={app} index={i} onClick={onCardClick} />
            ))}
            {provided.placeholder}
            {apps.length === 0 && !snapshot.isDraggingOver && (
              <div
                style={{
                  padding: '18px 12px', fontSize: 12,
                  color: 'var(--muted-2)', textAlign: 'center', fontStyle: 'italic',
                }}
              >
                Drop a role here
              </div>
            )}
          </div>
        </div>
      )}
    </Droppable>
  );
}
