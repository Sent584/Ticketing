import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import TicketCard from './TicketCard';

export default function KanbanColumn({ column, tickets, onTicketClick }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const Icon = column.icon;

  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Column Header */}
      <div className={`flex items-center gap-2 p-3 rounded-t-lg ${column.bgColor} border-b-2 ${column.borderColor}`}>
        <Icon className={`h-4 w-4 ${column.color}`} />
        <span className="font-medium text-foreground text-sm">{column.title}</span>
        <Badge 
          variant="secondary" 
          className="ml-auto h-5 px-1.5 text-xs font-semibold bg-background/80"
        >
          {tickets.length}
        </Badge>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 rounded-b-lg border border-t-0 border-border bg-muted/20
          transition-colors duration-200
          ${isOver ? 'ring-2 ring-primary ring-inset bg-primary/5' : ''}
        `}
      >
        <ScrollArea className="h-[calc(100vh-16rem)]">
          <SortableContext
            items={tickets.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="p-2 space-y-2">
              {tickets.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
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
        </ScrollArea>
      </div>
    </div>
  );
}
