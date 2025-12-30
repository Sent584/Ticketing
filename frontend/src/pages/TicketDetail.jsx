import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  User,
  Building2,
  Mail,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Pause,
  XCircle,
  FileText,
  MessageSquare,
  Send,
  MoreHorizontal,
  Eye,
  EyeOff,
  ChevronDown,
  Edit2,
  Paperclip,
  Ban,
  ShieldAlert
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Textarea } from '../components/ui/textarea';
import { ScrollArea } from '../components/ui/scroll-area';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../components/ui/dialog';
import {
  Alert,
  AlertDescription,
} from '../components/ui/alert';
import { toast } from 'sonner';
import { useTickets } from '../context/TicketContext';
import StatusChangeDialog from '../components/kanban/StatusChangeDialog';

const statusConfig = {
  'New': { icon: AlertCircle, color: 'text-status-new', bgLight: 'bg-kanban-new', borderColor: 'border-status-new' },
  'In Progress': { icon: Clock, color: 'text-status-progress', bgLight: 'bg-kanban-progress', borderColor: 'border-status-progress' },
  'Hold': { icon: Pause, color: 'text-status-hold', bgLight: 'bg-kanban-hold', borderColor: 'border-status-hold' },
  'Resolved': { icon: CheckCircle2, color: 'text-status-resolved', bgLight: 'bg-kanban-resolved', borderColor: 'border-status-resolved' },
  'Closed': { icon: CheckCircle2, color: 'text-status-closed', bgLight: 'bg-kanban-closed', borderColor: 'border-status-closed' },
  'Cancelled': { icon: Ban, color: 'text-muted-foreground', bgLight: 'bg-muted', borderColor: 'border-muted-foreground' },
  'Invalid': { icon: XCircle, color: 'text-status-invalid', bgLight: 'bg-kanban-invalid', borderColor: 'border-status-invalid' },
};

const priorityColors = {
  'Critical': 'bg-destructive text-destructive-foreground',
  'High': 'bg-warning text-warning-foreground',
  'Medium': 'bg-info text-info-foreground',
  'Low': 'bg-muted text-muted-foreground',
};

const STATUSES = ['New', 'In Progress', 'Hold', 'Resolved', 'Closed', 'Invalid'];
const OWNER_ALLOWED_STATUS = 'Cancelled';

export default function TicketDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getTicketById, addComment, updateTicketStatus, currentUser } = useTickets();
  
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [statusChangeDialog, setStatusChangeDialog] = useState({ open: false, newStatus: '' });
  const [cancelDialog, setCancelDialog] = useState({ open: false, remark: '' });

  const ticket = getTicketById(id);

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <FileText className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">Ticket Not Found</h2>
        <p className="text-muted-foreground mb-4">The ticket you&apos;re looking for doesn&apos;t exist.</p>
        <Button onClick={() => navigate('/')}>Go to Dashboard</Button>
      </div>
    );
  }

  // Check if current user is the ticket owner (requester)
  const isTicketOwner = ticket.requester.email === currentUser.email;
  
  // Check if ticket is in a final state (can't be changed)
  const isFinalState = ['Closed', 'Cancelled', 'Invalid'].includes(ticket.status);

  const StatusIcon = statusConfig[ticket.status]?.icon || AlertCircle;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} minutes ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }
    addComment(ticket.id, newComment, isInternal);
    setNewComment('');
    toast.success(isInternal ? 'Internal note added' : 'Comment added');
  };

  const handleStatusChange = (comment) => {
    updateTicketStatus(ticket.id, statusChangeDialog.newStatus, comment);
    setStatusChangeDialog({ open: false, newStatus: '' });
  };

  const openStatusDialog = (status) => {
    if (status !== ticket.status && !isTicketOwner) {
      setStatusChangeDialog({ open: true, newStatus: status });
    }
  };

  const handleCancelTicket = () => {
    if (!cancelDialog.remark.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }
    updateTicketStatus(ticket.id, 'Cancelled', `Cancelled by requester: ${cancelDialog.remark}`);
    setCancelDialog({ open: false, remark: '' });
    toast.success('Ticket cancelled successfully');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate(-1)}
          className="shrink-0 mt-1"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <Badge variant="secondary" className="font-mono text-sm">
              {ticket.id}
            </Badge>
            <Badge variant="outline" className="gap-1">
              {ticket.type === 'Issue' ? '🔴' : '❓'} {ticket.type}
            </Badge>
            <Badge variant="outline" className="gap-1">
              {ticket.category === 'Technical' ? '⚙️' : '🧩'} {ticket.category}
            </Badge>
            {ticket.department && (
              <Badge variant="outline" className="gap-1 text-secondary border-secondary/50">
                🏛️ {ticket.department}
              </Badge>
            )}
            <Badge className={priorityColors[ticket.priority]}>
              {ticket.priority}
            </Badge>
            {isTicketOwner && (
              <Badge variant="outline" className="gap-1 text-secondary border-secondary">
                <User className="h-3 w-3" />
                Your Ticket
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {ticket.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Cancel button for ticket owner */}
          {isTicketOwner && !isFinalState && (
            <Button 
              variant="outline" 
              className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={() => setCancelDialog({ open: true, remark: '' })}
            >
              <Ban className="h-4 w-4" />
              Cancel Ticket
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Edit2 className="mr-2 h-4 w-4" />
                Edit Ticket
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Paperclip className="mr-2 h-4 w-4" />
                Add Attachment
              </DropdownMenuItem>
              {isTicketOwner && !isFinalState && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive focus:text-destructive"
                    onClick={() => setCancelDialog({ open: true, remark: '' })}
                  >
                    <Ban className="mr-2 h-4 w-4" />
                    Cancel Ticket
                  </DropdownMenuItem>
                </>
              )}
              {!isTicketOwner && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive focus:text-destructive"
                    onClick={() => openStatusDialog('Invalid')}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Mark as Invalid
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Owner Notice */}
          {isTicketOwner && !isFinalState && (
            <Alert className="border-secondary/30 bg-secondary-soft/30">
              <ShieldAlert className="h-4 w-4 text-secondary" />
              <AlertDescription className="text-sm">
                As the ticket owner, you can add comments and track progress. Only support executives can change the ticket status. 
                You may <button className="font-medium underline text-secondary" onClick={() => setCancelDialog({ open: true, remark: '' })}>cancel this ticket</button> if no longer needed.
              </AlertDescription>
            </Alert>
          )}

          {/* Status Bar - Only show for non-owners */}
          {!isTicketOwner && (
            <Card className="border-0 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-4 overflow-x-auto pb-1">
                  {STATUSES.map((status, index) => {
                    const config = statusConfig[status];
                    const Icon = config.icon;
                    const isCurrent = ticket.status === status;
                    const isPast = STATUSES.indexOf(ticket.status) > index;
                    
                    return (
                      <button
                        key={status}
                        onClick={() => openStatusDialog(status)}
                        disabled={isFinalState}
                        className={`
                          flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                          transition-all duration-200 whitespace-nowrap
                          ${isFinalState ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                          ${isCurrent 
                            ? `${config.bgLight} ${config.color} ring-2 ring-offset-2 ring-offset-background ${config.borderColor.replace('border', 'ring')}` 
                            : isPast 
                              ? 'bg-muted/50 text-muted-foreground' 
                              : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }
                        `}
                      >
                        <Icon className="h-4 w-4" />
                        {status}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Status Display for Owners - Read Only */}
          {isTicketOwner && (
            <Card className="border-0 shadow-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Current Status:</span>
                    <Badge 
                      variant="secondary" 
                      className={`gap-1.5 text-sm py-1.5 px-3 ${statusConfig[ticket.status]?.bgLight} ${statusConfig[ticket.status]?.color}`}
                    >
                      <StatusIcon className="h-4 w-4" />
                      {ticket.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Updated {formatRelativeTime(ticket.updatedAt)}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start border-b border-border rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger 
                value="details" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-secondary data-[state=active]:bg-transparent px-4 py-3"
              >
                Details
              </TabsTrigger>
              <TabsTrigger 
                value="activity" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-secondary data-[state=active]:bg-transparent px-4 py-3"
              >
                Activity ({ticket.timeline.length})
              </TabsTrigger>
              <TabsTrigger 
                value="comments" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-secondary data-[state=active]:bg-transparent px-4 py-3"
              >
                Comments ({ticket.comments.length})
              </TabsTrigger>
            </TabsList>

            {/* Details Tab */}
            <TabsContent value="details" className="mt-6">
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Original Request</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                    {ticket.description}
                  </p>
                  
                  {ticket.attachments?.length > 0 && (
                    <div className="pt-4 border-t border-border">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Attachments</p>
                      <div className="flex flex-wrap gap-2">
                        {ticket.attachments.map((file, index) => (
                          <Badge key={index} variant="secondary" className="gap-1.5">
                            <Paperclip className="h-3 w-3" />
                            {file}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="mt-6">
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Activity Timeline</CardTitle>
                  <CardDescription>Complete history of this ticket</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] pr-4">
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                      
                      <div className="space-y-6">
                        {[...ticket.timeline].reverse().map((entry, index) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="relative pl-10"
                          >
                            {/* Timeline dot */}
                            <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-secondary ring-4 ring-background" />
                            
                            <div className="bg-muted/30 rounded-lg p-3">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <span className="font-medium text-sm text-foreground">
                                  {entry.action}
                                </span>
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                  {formatRelativeTime(entry.timestamp)}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                by {entry.user}
                              </p>
                              {entry.details && (
                                <p className="text-sm text-foreground/80 mt-2 bg-background/50 p-2 rounded">
                                  {entry.details}
                                </p>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Comments Tab */}
            <TabsContent value="comments" className="mt-6 space-y-4">
              {/* Add Comment */}
              <Card className="border-0 shadow-card">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <Textarea
                      placeholder={isTicketOwner ? "Add a comment or question..." : "Add a comment or internal note..."}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                    <div className="flex items-center justify-between">
                      {!isTicketOwner ? (
                        <div className="flex items-center gap-2">
                          <Switch
                            id="internal"
                            checked={isInternal}
                            onCheckedChange={setIsInternal}
                          />
                          <Label htmlFor="internal" className="text-sm text-muted-foreground flex items-center gap-1.5">
                            {isInternal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            {isInternal ? 'Internal note (not visible to requester)' : 'Public reply'}
                          </Label>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Your comment will be visible to the support team
                        </span>
                      )}
                      <Button onClick={handleAddComment} className="gap-2">
                        <Send className="h-4 w-4" />
                        {isInternal && !isTicketOwner ? 'Add Note' : 'Reply'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Comments List */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Conversation</CardTitle>
                </CardHeader>
                <CardContent>
                  {ticket.comments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>No comments yet</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px] pr-4">
                      <div className="space-y-4">
                        {ticket.comments
                          .filter(comment => !isTicketOwner || !comment.isInternal) // Hide internal notes from owner
                          .map((comment, index) => (
                          <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`p-4 rounded-lg ${comment.isInternal ? 'bg-warning-soft border-l-4 border-warning' : 'bg-muted/30'}`}
                          >
                            <div className="flex items-start gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                                  {comment.user.split(' ').slice(0, 2).map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm text-foreground">
                                    {comment.user}
                                  </span>
                                  {comment.isInternal && (
                                    <Badge variant="outline" className="text-[10px] h-4 gap-1">
                                      <EyeOff className="h-2.5 w-2.5" />
                                      Internal
                                    </Badge>
                                  )}
                                  <span className="text-xs text-muted-foreground">
                                    {formatRelativeTime(comment.timestamp)}
                                  </span>
                                </div>
                                <p className="text-sm text-foreground/90">
                                  {comment.message}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status Card */}
          <Card className={`border-0 shadow-card border-l-4 ${statusConfig[ticket.status]?.borderColor}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 rounded-lg ${statusConfig[ticket.status]?.bgLight}`}>
                  <StatusIcon className={`h-5 w-5 ${statusConfig[ticket.status]?.color}`} />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase">Status</p>
                  <p className="font-semibold text-foreground">{ticket.status}</p>
                </div>
              </div>

              {/* Status selector for support executives only */}
              {!isTicketOwner && !isFinalState && (
                <Select 
                  value={ticket.status} 
                  onValueChange={(status) => openStatusDialog(status)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(status => {
                      const config = statusConfig[status];
                      const Icon = config.icon;
                      return (
                        <SelectItem key={status} value={status}>
                          <div className="flex items-center gap-2">
                            <Icon className={`h-4 w-4 ${config.color}`} />
                            {status}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}

              {/* Cancel button for owner in sidebar */}
              {isTicketOwner && !isFinalState && (
                <Button 
                  variant="outline" 
                  className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                  onClick={() => setCancelDialog({ open: true, remark: '' })}
                >
                  <Ban className="h-4 w-4" />
                  Cancel Ticket
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Ticket Info */}
          <Card className="border-0 shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">TICKET INFO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Assigned To</p>
                  <p className="text-sm font-medium text-foreground">{ticket.assignedRole}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm text-foreground">{formatDate(ticket.createdAt)}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm text-foreground">{formatRelativeTime(ticket.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requester Info */}
          <Card className="border-0 shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">REQUESTER</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                    {ticket.requester.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">{ticket.requester.name}</p>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Building2 className="h-3 w-3" />
                    {ticket.requester.department}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {ticket.requester.email}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Status Change Dialog - for support executives */}
      <StatusChangeDialog
        open={statusChangeDialog.open}
        onOpenChange={(open) => !open && setStatusChangeDialog({ open: false, newStatus: '' })}
        ticket={ticket}
        newStatus={statusChangeDialog.newStatus}
        onConfirm={handleStatusChange}
      />

      {/* Cancel Ticket Dialog - for ticket owner */}
      <Dialog open={cancelDialog.open} onOpenChange={(open) => !open && setCancelDialog({ open: false, remark: '' })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Ban className="h-5 w-5 text-destructive" />
              Cancel Ticket
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this ticket? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Ticket Info */}
            <div className="p-3 bg-muted/30 rounded-lg">
              <p className="text-xs font-medium text-muted-foreground mb-1">TICKET</p>
              <p className="font-mono text-sm text-secondary">{ticket.id}</p>
              <p className="text-sm text-foreground mt-1 line-clamp-2">{ticket.title}</p>
            </div>

            {/* Remark Input */}
            <div className="space-y-2">
              <Label htmlFor="cancel-remark">Reason for Cancellation *</Label>
              <Textarea
                id="cancel-remark"
                placeholder="Please explain why you are cancelling this ticket..."
                value={cancelDialog.remark}
                onChange={(e) => setCancelDialog(prev => ({ ...prev, remark: e.target.value }))}
                className="min-h-[100px] resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This remark will be recorded in the ticket history.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialog({ open: false, remark: '' })}>
              Keep Ticket
            </Button>
            <Button 
              variant="destructive"
              onClick={handleCancelTicket}
              disabled={!cancelDialog.remark.trim()}
              className="gap-2"
            >
              <Ban className="h-4 w-4" />
              Cancel Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
