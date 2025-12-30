import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Badge } from '../ui/badge';
import TicketCard from './TicketCard';

export default function KanbanColumn({ column, tickets, onTicketClick }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const Icon = column.icon;

  return (
    <div 
      className="flex flex-col bg-background rounded-lg shadow-card border border-border"
      style={{ 
        width: '280px',
        minWidth: '280px',
        maxWidth: '280px',
        flexShrink: 0 
      }}
    >
      {/* Column Header */}
      <div 
        className={`
          flex items-center gap-2 px-3 py-3 rounded-t-lg border-b-2
          ${column.bgColor} ${column.borderColor}
        `}
      >
        <Icon className={`h-4 w-4 flex-shrink-0 ${column.color}`} />
        <span className="font-medium text-foreground text-sm truncate">{column.title}</span>
        <Badge 
          variant="secondary" 
          className="ml-auto h-5 min-w-[20px] px-1.5 text-xs font-semibold bg-background/80 flex-shrink-0"
        >
          {tickets.length}
        </Badge>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 overflow-y-auto overflow-x-hidden
          transition-colors duration-200 rounded-b-lg
          ${isOver ? 'ring-2 ring-secondary ring-inset bg-secondary/5' : 'bg-muted/10'}
        `}
        style={{
          maxHeight: 'calc(100vh - 14rem)',
          minHeight: '200px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        <SortableContext
          items={tickets.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="p-2 space-y-2">
            {tickets.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-muted/50 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-muted-foreground/50" />
                </div>
                No tickets
              </div>
            ) : (
              tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onClick={() => onTicketClick(ticket)}
                />
              ))
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
