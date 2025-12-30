import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Upload,
  Loader2,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  FileText,
  Trash2,
  Clock
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { toast } from 'sonner';
import { useTickets } from '../context/TicketContext';

const statusConfig = {
  'New': { icon: AlertCircle, color: 'text-status-new', bgLight: 'bg-kanban-new' },
  'In Progress': { icon: Clock, color: 'text-status-progress', bgLight: 'bg-kanban-progress' },
  'Hold': { icon: Clock, color: 'text-status-hold', bgLight: 'bg-kanban-hold' },
  'Resolved': { icon: CheckCircle2, color: 'text-status-resolved', bgLight: 'bg-kanban-resolved' },
  'Closed': { icon: CheckCircle2, color: 'text-status-closed', bgLight: 'bg-kanban-closed' },
  'Invalid': { icon: AlertCircle, color: 'text-status-invalid', bgLight: 'bg-kanban-invalid' },
};

const classificationRules = [
  { keywords: ['error', 'bug', 'crash', 'fail', 'broken', 'not working', '403', '404', '500', 'timeout', 'login', 'sso', 'password'], type: 'Issue', category: 'Technical' },
  { keywords: ['how to', 'how do', 'what is', 'can i', 'is it possible', 'clarification', 'process', 'policy', 'procedure'], type: 'Query', category: 'Functional' },
  { keywords: ['database', 'server', 'api', 'code', 'deployment', 'performance', 'integration', 'security', 'network'], type: 'Issue', category: 'Technical' },
  { keywords: ['leave', 'salary', 'reimbursement', 'hr', 'lta', 'medical', 'attendance', 'employee', 'joining', 'onboarding'], type: 'Query', category: 'Functional' },
];

export default function TicketCreation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createTicket, currentUser, getMyTickets } = useTickets();
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'create');
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classification, setClassification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const myTickets = getMyTickets();

  const analyzeContent = (content) => {
    const lowerContent = content.toLowerCase();
    let bestMatch = { type: 'Query', category: 'Functional', score: 0 };
    
    for (const rule of classificationRules) {
      const matchCount = rule.keywords.filter(keyword => 
        lowerContent.includes(keyword)
      ).length;
      
      if (matchCount > bestMatch.score) {
        bestMatch = { type: rule.type, category: rule.category, score: matchCount };
      }
    }
    
    const assignedRole = bestMatch.category === 'Technical' 
      ? 'DISHA Support Executive' 
      : 'HR Support Executive';
    
    return {
      type: bestMatch.type,
      category: bestMatch.category,
      assignedRole,
      priority: bestMatch.type === 'Issue' ? 'High' : 'Medium',
      confidence: Math.min(95, 70 + bestMatch.score * 5)
    };
  };

  const handleAnalyze = async () => {
    if (!description.trim()) {
      toast.error('Please describe your issue or query');
      return;
    }
    
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = analyzeContent(description);
    setClassification(result);
    
    if (!title.trim()) {
      const words = description.split(' ').slice(0, 8).join(' ');
      setTitle(words + (description.split(' ').length > 8 ? '...' : ''));
    }
    
    setIsAnalyzing(false);
    toast.success('Analysis complete!');
  };

  const handleSubmit = async () => {
    if (!classification) {
      toast.error('Please analyze your ticket first');
      return;
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const ticket = createTicket({
      title: title.trim() || description.slice(0, 50),
      description,
      type: classification.type,
      category: classification.category,
      priority: classification.priority,
      assignedRole: classification.assignedRole,
      requester: {
        name: currentUser.name,
        department: currentUser.department,
        email: currentUser.email
      },
      attachments: files.map(f => f.name)
    });
    
    setIsSubmitting(false);
    toast.success('Ticket created successfully!');
    navigate(`/ticket/${ticket.id}`);
  };

  const handleFileUpload = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setDescription('');
    setTitle('');
    setFiles([]);
    setClassification(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate('/')}
          className="shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Support Center
          </h1>
          <p className="text-muted-foreground">
            Create a new ticket or track your existing requests
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start border-b border-border rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger 
            value="create" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
          >
            Create Ticket
          </TabsTrigger>
          <TabsTrigger 
            value="history" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
          >
            My Tickets ({myTickets.length})
          </TabsTrigger>
        </TabsList>

        {/* Create Ticket Tab */}
        <TabsContent value="create" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg font-display">Describe Your Request</CardTitle>
                  <CardDescription>
                    Provide details about your issue or query. Our AI will automatically classify it.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title (optional)</Label>
                    <Input
                      id="title"
                      placeholder="Brief summary of your issue..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your issue or question in detail...&#10;&#10;Include:&#10;• What you were trying to do&#10;• What happened instead&#10;• Any error messages you saw"
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (classification) setClassification(null);
                      }}
                      className="min-h-[200px] resize-none"
                    />
                  </div>

                  {/* File Upload */}
                  <div className="space-y-2">
                    <Label>Attachments</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                      />
                      <label 
                        htmlFor="file-upload"
                        className="flex flex-col items-center gap-2 cursor-pointer"
                      >
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          Click to upload screenshots or documents
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Max 10MB per file
                        </span>
                      </label>
                    </div>
                    
                    {files.length > 0 && (
                      <div className="space-y-2 mt-3">
                        {files.map((file, index) => (
                          <div 
                            key={index}
                            className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                          >
                            <FileText className="h-5 w-5 text-muted-foreground" />
                            <span className="text-sm flex-1 truncate">{file.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {(file.size / 1024).toFixed(1)} KB
                            </span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => removeFile(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="outline"
                      onClick={resetForm}
                      disabled={!description && !title && files.length === 0}
                    >
                      Reset
                    </Button>
                    <Button 
                      onClick={handleAnalyze}
                      disabled={!description.trim() || isAnalyzing}
                      className="gap-2 flex-1"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Analyze Content
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Classification Result */}
            <div className="space-y-6">
              <Card className={`border-0 shadow-card transition-all ${classification ? 'ring-2 ring-success/50' : ''}`}>
                <CardHeader>
                  <CardTitle className="text-lg font-display flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI Classification
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {classification ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 p-3 bg-success-soft rounded-lg">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                        <span className="text-sm font-medium text-success">Analysis Complete</span>
                        <Badge variant="secondary" className="ml-auto">
                          {classification.confidence}% confident
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Type</span>
                          <Badge variant="outline" className="gap-1.5">
                            {classification.type === 'Issue' ? (
                              <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5 text-info" />
                            )}
                            {classification.type}
                          </Badge>
                        </div>

                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Category</span>
                          <Badge variant="outline">
                            {classification.category === 'Technical' ? '⚙️' : '🧩'}
                            {classification.category}
                          </Badge>
                        </div>

                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Priority</span>
                          <Badge 
                            className={classification.priority === 'High' 
                              ? 'bg-warning text-warning-foreground' 
                              : 'bg-info text-info-foreground'
                            }
                          >
                            {classification.priority}
                          </Badge>
                        </div>

                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Route To</span>
                          <span className="text-sm font-medium text-secondary">
                            {classification.assignedRole}
                          </span>
                        </div>
                      </div>

                      <Button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            Submit Ticket
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </motion.div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Sparkles className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">Enter your description and click &quot;Analyze Content&quot; to see the AI classification.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Info Card */}
                <Card className="bg-secondary-soft/30 border-0">
                <CardContent className="p-4">
                  <h4 className="font-medium text-foreground mb-2">How it works</h4>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-secondary">1.</span>
                      Describe your issue or query in detail
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-secondary">2.</span>
                      Our AI analyzes and classifies your request
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-secondary">3.</span>
                      Ticket is automatically routed to the right team
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* My Tickets Tab */}
        <TabsContent value="history" className="mt-6">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-lg font-display">Ticket History</CardTitle>
              <CardDescription>Track the status of all your submitted tickets</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {myTickets.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold">TICKET ID</TableHead>
                      <TableHead className="text-xs font-semibold">TITLE</TableHead>
                      <TableHead className="text-xs font-semibold">TYPE</TableHead>
                      <TableHead className="text-xs font-semibold">CATEGORY</TableHead>
                      <TableHead className="text-xs font-semibold">STATUS</TableHead>
                      <TableHead className="text-xs font-semibold">UPDATED</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myTickets.map((ticket) => {
                      const StatusIcon = statusConfig[ticket.status]?.icon || AlertCircle;
                      return (
                        <TableRow 
                          key={ticket.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/ticket/${ticket.id}`)}
                        >
                          <TableCell className="font-mono text-sm font-medium text-secondary">
                            {ticket.id}
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs truncate font-medium">{ticket.title}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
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
                              className={`gap-1.5 ${statusConfig[ticket.status]?.bgLight} ${statusConfig[ticket.status]?.color}`}
                            >
                              <StatusIcon className="h-3 w-3" />
                              {ticket.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(ticket.updatedAt)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                  <p className="text-muted-foreground">No tickets found</p>
                  <Button 
                    variant="link" 
                    onClick={() => setActiveTab('create')}
                    className="mt-2"
                  >
                    Create your first ticket
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
