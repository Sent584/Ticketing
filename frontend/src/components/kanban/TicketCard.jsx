import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import {
  GripVertical,
  User,
  Clock,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';

const priorityColors = {
  'Critical': 'bg-destructive text-destructive-foreground',
  'High': 'bg-warning text-warning-foreground',
  'Medium': 'bg-info text-info-foreground',
  'Low': 'bg-muted text-muted-foreground',
};

export default function TicketCard({ ticket, onClick, isDragging }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: ticket.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const cardClasses = `
    group cursor-pointer select-none
    bg-card border border-border hover:border-primary/30
    shadow-card hover:shadow-elevation-2
    transition-all duration-200
    ${isDragging || isSortableDragging ? 'opacity-90 shadow-elevation-4 scale-105 ring-2 ring-primary' : ''}
  `;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
    >
      <Card 
        className={cardClasses}
        onClick={onClick}
      >
        <CardContent className="p-3">
          {/* Header */}
          <div className="flex items-start gap-2 mb-2">
            <div
              {...listeners}
              className="mt-0.5 p-0.5 rounded hover:bg-muted cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-medium text-secondary">
                  {ticket.id}
                </span>
                <Badge className={`h-5 text-[10px] ${priorityColors[ticket.priority]}`}>
                  {ticket.priority}
                </Badge>
              </div>
              <h4 className="text-sm font-medium text-foreground line-clamp-2 leading-snug">
                {ticket.title}
              </h4>
            </div>
          </div>

          {/* Type & Category Tags */}
          <div className="flex items-center gap-1.5 mb-3">
            <Badge variant="outline" className="h-5 text-[10px] px-1.5 gap-0.5">
              {ticket.type === 'Issue' ? '🔴' : '❓'}
              {ticket.type}
            </Badge>
            <Badge variant="outline" className="h-5 text-[10px] px-1.5 gap-0.5">
              {ticket.category === 'Technical' ? '⚙️' : '🧩'}
              {ticket.category}
            </Badge>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Avatar className="h-5 w-5">
                <AvatarFallback className="text-[8px] bg-muted">
                  {ticket.requester.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <span className="truncate max-w-[80px]">
                {ticket.requester.name.split(' ')[0]}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {ticket.comments?.length > 0 && (
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {ticket.comments.length}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(ticket.createdAt)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
