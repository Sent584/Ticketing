import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  ArrowLeft,
  Filter,
  Search,
  AlertCircle,
  Clock,
  Pause,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Ban
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { useTickets } from '../context/TicketContext';
import KanbanColumn from '../components/kanban/KanbanColumn';
import TicketCard from '../components/kanban/TicketCard';
import StatusChangeDialog from '../components/kanban/StatusChangeDialog';

const COLUMNS = [
  { id: 'New', title: 'New', icon: AlertCircle, color: 'text-status-new', bgColor: 'bg-kanban-new', borderColor: 'border-status-new' },
  { id: 'In Progress', title: 'In Progress', icon: Clock, color: 'text-status-progress', bgColor: 'bg-kanban-progress', borderColor: 'border-status-progress' },
  { id: 'Hold', title: 'Hold', icon: Pause, color: 'text-status-hold', bgColor: 'bg-kanban-hold', borderColor: 'border-status-hold' },
  { id: 'Resolved', title: 'Resolved', icon: CheckCircle2, color: 'text-status-resolved', bgColor: 'bg-kanban-resolved', borderColor: 'border-status-resolved' },
  { id: 'Closed', title: 'Closed', icon: CheckCircle2, color: 'text-status-closed', bgColor: 'bg-kanban-closed', borderColor: 'border-status-closed' },
  { id: 'Cancelled', title: 'Cancelled', icon: Ban, color: 'text-muted-foreground', bgColor: 'bg-muted', borderColor: 'border-muted-foreground' },
  { id: 'Invalid', title: 'Invalid', icon: XCircle, color: 'text-status-invalid', bgColor: 'bg-kanban-invalid', borderColor: 'border-status-invalid' },
];

export default function KanbanBoard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { tickets, getTicketsByRole, updateTicketStatus } = useTickets();
  
  const roleFilter = searchParams.get('role') || '';
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [statusChangeDialog, setStatusChangeDialog] = useState({ open: false, ticket: null, newStatus: '' });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Filter tickets based on role and search
  const filteredTickets = useMemo(() => {
    let filtered = roleFilter ? getTicketsByRole(roleFilter) : tickets;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(ticket => 
        ticket.id.toLowerCase().includes(query) ||
        ticket.title.toLowerCase().includes(query) ||
        ticket.requester.name.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [tickets, roleFilter, searchQuery, getTicketsByRole]);

  // Group tickets by status
  const ticketsByStatus = useMemo(() => {
    const grouped = {};
    COLUMNS.forEach(col => {
      grouped[col.id] = filteredTickets.filter(t => t.status === col.id);
    });
    return grouped;
  }, [filteredTickets]);

  const activeTicket = activeId ? filteredTickets.find(t => t.id === activeId) : null;

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const ticket = filteredTickets.find(t => t.id === active.id);
    if (!ticket) {
      setActiveId(null);
      return;
    }

    // Check if dropped on a column or another ticket
    let newStatus = over.id;
    
    // If dropped on a ticket, get the ticket's status
    const overTicket = filteredTickets.find(t => t.id === over.id);
    if (overTicket) {
      newStatus = overTicket.status;
    }

    // If status changed, open dialog for comment
    if (COLUMNS.some(col => col.id === newStatus) && ticket.status !== newStatus) {
      setStatusChangeDialog({
        open: true,
        ticket,
        newStatus
      });
    }
    
    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const handleStatusChange = (comment) => {
    const { ticket, newStatus } = statusChangeDialog;
    if (ticket && newStatus) {
      updateTicketStatus(ticket.id, newStatus, comment);
    }
    setStatusChangeDialog({ open: false, ticket: null, newStatus: '' });
  };

  const handleRoleChange = (value) => {
    if (value === 'all') {
      searchParams.delete('role');
    } else {
      searchParams.set('role', value);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] min-h-0">
      {/* Header */}
      <div className="flex-shrink-0 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/')}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground truncate">
                {roleFilter ? `${roleFilter.replace(' Executive', '')} Board` : 'All Tickets'}
              </h1>
              <p className="text-muted-foreground text-sm">
                {filteredTickets.length} ticket{filteredTickets.length !== 1 ? 's' : ''} across all stages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-40 lg:w-48 pl-9 h-9 bg-background"
              />
            </div>

            <Select value={roleFilter || 'all'} onValueChange={handleRoleChange}>
              <SelectTrigger className="w-[140px] sm:w-[180px] h-9">
                <Filter className="h-4 w-4 mr-2 flex-shrink-0" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="DISHA Support Executive">DISHA Support</SelectItem>
                <SelectItem value="HR Support Executive">HR Support</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 min-h-0 -mx-4 sm:-mx-6 lg:-mx-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          {/* Scrollable container */}
          <div 
            className="h-full overflow-x-auto overflow-y-hidden px-4 sm:px-6 lg:px-8"
            style={{
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'thin',
            }}
          >
            <div 
              className="inline-flex gap-3 sm:gap-4 h-full pb-4"
              style={{ minWidth: 'max-content' }}
            >
              {COLUMNS.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tickets={ticketsByStatus[column.id]}
                  onTicketClick={(ticket) => navigate(`/ticket/${ticket.id}`)}
                />
              ))}
            </div>
          </div>

          <DragOverlay dropAnimation={null}>
            {activeTicket ? (
              <TicketCard ticket={activeTicket} isDragging />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Status Change Dialog */}
      <StatusChangeDialog
        open={statusChangeDialog.open}
        onOpenChange={(open) => !open && setStatusChangeDialog({ open: false, ticket: null, newStatus: '' })}
        ticket={statusChangeDialog.ticket}
        newStatus={statusChangeDialog.newStatus}
        onConfirm={handleStatusChange}
      />
    </div>
  );
}
