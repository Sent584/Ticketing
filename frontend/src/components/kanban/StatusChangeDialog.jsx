import React, { useState } from 'react';
import {
  AlertCircle,
  Pause,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Ban
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';

const statusConfig = {
  'New': { icon: AlertCircle, color: 'text-status-new', bgLight: 'bg-kanban-new' },
  'In Progress': { icon: Clock, color: 'text-status-progress', bgLight: 'bg-kanban-progress' },
  'Hold': { icon: Pause, color: 'text-status-hold', bgLight: 'bg-kanban-hold', prompt: 'Please provide the reason for putting this ticket on hold and any dependencies.' },
  'Resolved': { icon: CheckCircle2, color: 'text-status-resolved', bgLight: 'bg-kanban-resolved', prompt: 'Please provide a resolution summary for this ticket.' },
  'Closed': { icon: CheckCircle2, color: 'text-status-closed', bgLight: 'bg-kanban-closed', prompt: 'Please confirm the final closure of this ticket.' },
  'Cancelled': { icon: Ban, color: 'text-muted-foreground', bgLight: 'bg-muted', prompt: 'This ticket was cancelled by the requester.' },
  'Invalid': { icon: XCircle, color: 'text-status-invalid', bgLight: 'bg-kanban-invalid', prompt: 'Please provide justification for marking this ticket as invalid.' },
};

export default function StatusChangeDialog({ open, onOpenChange, ticket, newStatus, onConfirm }) {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!ticket || !newStatus) return null;

  const oldConfig = statusConfig[ticket.status];
  const newConfig = statusConfig[newStatus];
  const OldIcon = oldConfig?.icon || AlertCircle;
  const NewIcon = newConfig?.icon || AlertCircle;

  const handleConfirm = async () => {
    if (!comment.trim()) {
      toast.error('Please provide a comment for this status change');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    onConfirm(comment);
    setComment('');
    setIsSubmitting(false);
    toast.success(`Ticket status updated to ${newStatus}`);
  };

  const handleClose = () => {
    setComment('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Update Ticket Status</DialogTitle>
          <DialogDescription>
            {newConfig?.prompt || 'Please provide a comment for this status change.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Status Transition Visual */}
          <div className="flex items-center justify-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={`gap-1.5 ${oldConfig?.bgLight} ${oldConfig?.color}`}
              >
                <OldIcon className="h-3 w-3" />
                {ticket.status}
              </Badge>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={`gap-1.5 ${newConfig?.bgLight} ${newConfig?.color}`}
              >
                <NewIcon className="h-3 w-3" />
                {newStatus}
              </Badge>
            </div>
          </div>

          {/* Ticket Info */}
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs font-medium text-muted-foreground mb-1">TICKET</p>
            <p className="font-mono text-sm text-primary">{ticket.id}</p>
            <p className="text-sm text-foreground mt-1 line-clamp-2">{ticket.title}</p>
          </div>

          {/* Comment Input */}
          <div className="space-y-2">
            <Label htmlFor="comment">Comment *</Label>
            <Textarea
              id="comment"
              placeholder={
                newStatus === 'Hold' 
                  ? 'Reason for hold and any dependencies...' 
                  : newStatus === 'Resolved'
                    ? 'Resolution summary and actions taken...'
                    : newStatus === 'Invalid'
                      ? 'Reason for marking as invalid...'
                      : 'Add your comment...'
              }
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[100px] resize-none"
            />
            <p className="text-xs text-muted-foreground">
              This comment will be added to the ticket timeline.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={isSubmitting || !comment.trim()}
          >
            {isSubmitting ? 'Updating...' : 'Update Status'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
