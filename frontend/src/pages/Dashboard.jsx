import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  ArrowRight,
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Pause,
  XCircle,
  TrendingUp,
  Users,
  Zap,
  Filter,
  MoreHorizontal,
  Ban
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { useTickets } from '../context/TicketContext';
import CreateTicketModal from '../components/tickets/CreateTicketModal';

const statusConfig = {
  'New': { icon: AlertCircle, color: 'bg-status-new', textColor: 'text-status-new', bgLight: 'bg-kanban-new' },
  'In Progress': { icon: Clock, color: 'bg-status-progress', textColor: 'text-status-progress', bgLight: 'bg-kanban-progress' },
  'Hold': { icon: Pause, color: 'bg-status-hold', textColor: 'text-status-hold', bgLight: 'bg-kanban-hold' },
  'Resolved': { icon: CheckCircle2, color: 'bg-status-resolved', textColor: 'text-status-resolved', bgLight: 'bg-kanban-resolved' },
  'Closed': { icon: CheckCircle2, color: 'bg-status-closed', textColor: 'text-status-closed', bgLight: 'bg-kanban-closed' },
  'Cancelled': { icon: Ban, color: 'bg-muted', textColor: 'text-muted-foreground', bgLight: 'bg-muted' },
  'Invalid': { icon: XCircle, color: 'bg-status-invalid', textColor: 'text-status-invalid', bgLight: 'bg-kanban-invalid' },
};

const priorityColors = {
  'Critical': 'bg-destructive text-destructive-foreground',
  'High': 'bg-warning text-warning-foreground',
  'Medium': 'bg-info text-info-foreground',
  'Low': 'bg-muted text-muted-foreground',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { tickets, currentUser, getMyTickets } = useTickets();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Calculate stats
  const stats = {
    total: tickets.length,
    new: tickets.filter(t => t.status === 'New').length,
    inProgress: tickets.filter(t => t.status === 'In Progress').length,
    resolved: tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length,
  };

  const myTickets = getMyTickets();
  const recentTickets = [...tickets].sort((a, b) => 
    new Date(b.updatedAt) - new Date(a.updatedAt)
  ).slice(0, 5);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const statsCards = [
    { label: 'Total Tickets', value: stats.total, icon: Ticket, color: 'text-secondary', bgColor: 'bg-secondary-soft' },
    { label: 'New', value: stats.new, icon: AlertCircle, color: 'text-status-new', bgColor: 'bg-kanban-new' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-info', bgColor: 'bg-info-soft' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: 'text-success', bgColor: 'bg-success-soft' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Here&apos;s what&apos;s happening with your tickets today.
          </p>
        </div>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2 shadow-elevation-2"
        >
          <Plus className="h-4 w-4" />
          Raise Ticket
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="relative overflow-hidden border-0 shadow-card hover:shadow-elevation-2 transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card 
            className="group cursor-pointer border-2 border-dashed border-border hover:border-secondary/50 hover:bg-secondary-soft/30 transition-all"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                <Zap className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Quick Ticket</h3>
                <p className="text-sm text-muted-foreground">Create a new support ticket</p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground group-hover:text-secondary group-hover:translate-x-1 transition-all" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Link to="/kanban?role=DISHA Support Center">
            <Card className="group cursor-pointer hover:shadow-elevation-2 transition-all">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-secondary-soft">
                  <TrendingUp className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">DISHA Board</h3>
                  <p className="text-sm text-muted-foreground">Technical support tickets</p>
                </div>
                <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground group-hover:text-secondary group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Link to="/kanban?role=IITH Support Service Center">
            <Card className="group cursor-pointer hover:shadow-elevation-2 transition-all">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-success-soft">
                  <Users className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">IITH Board</h3>
                  <p className="text-sm text-muted-foreground">Service center tickets</p>
                </div>
                <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground group-hover:text-success group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      </div>

      {/* Tickets Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card className="border-0 shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-display">Recent Tickets</CardTitle>
                <CardDescription>Latest tickets across all categories</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="h-9">
                    <TabsTrigger value="all" className="text-xs px-3">All</TabsTrigger>
                    <TabsTrigger value="my" className="text-xs px-3">My Tickets</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="w-28 text-xs font-semibold">TICKET ID</TableHead>
                    <TableHead className="text-xs font-semibold">TITLE</TableHead>
                    <TableHead className="w-24 text-xs font-semibold">TYPE</TableHead>
                    <TableHead className="w-28 text-xs font-semibold">CATEGORY</TableHead>
                    <TableHead className="w-28 text-xs font-semibold">STATUS</TableHead>
                    <TableHead className="w-24 text-xs font-semibold">PRIORITY</TableHead>
                    <TableHead className="w-28 text-xs font-semibold">UPDATED</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(activeTab === 'all' ? recentTickets : myTickets.slice(0, 5)).map((ticket) => {
                    const StatusIcon = statusConfig[ticket.status]?.icon || AlertCircle;
                    return (
                      <TableRow 
                        key={ticket.id} 
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => navigate(`/ticket/${ticket.id}`)}
                      >
                        <TableCell className="font-mono text-sm font-medium text-secondary">
                          {ticket.id}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate font-medium text-foreground">
                            {ticket.title}
                          </div>
                          <div className="text-xs text-muted-foreground truncate max-w-xs">
                            {ticket.requester.name} • {ticket.requester.department}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">
                            {ticket.type === 'Issue' ? '🔴' : '❓'} {ticket.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {ticket.category === 'Technical' ? '⚙️' : '🧩'} {ticket.category}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary" 
                            className={`gap-1.5 font-normal ${statusConfig[ticket.status]?.bgLight} ${statusConfig[ticket.status]?.textColor}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {ticket.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`font-normal ${priorityColors[ticket.priority]}`}>
                            {ticket.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(ticket.updatedAt)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/ticket/${ticket.id}`);
                              }}>
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                Copy Ticket ID
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="p-4 border-t border-border">
              <Link to="/kanban">
                <Button variant="ghost" className="w-full gap-2 text-muted-foreground hover:text-foreground">
                  View all tickets
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Create Ticket Modal */}
      <CreateTicketModal 
        open={isCreateModalOpen} 
        onOpenChange={setIsCreateModalOpen} 
      />
    </div>
  );
}
