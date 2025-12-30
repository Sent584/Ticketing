import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Loader2,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  FileText,
  Trash2,
  Clock,
  ChevronRight,
  Info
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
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
  { keywords: ['error', 'bug', 'crash', 'fail', 'broken', 'not working', '403', '404', '500', 'timeout', 'login', 'sso', 'password', 'not able', 'unable', 'cannot', 'can\'t', 'missing', 'disappeared', 'gone', 'not showing', 'not visible', 'not loading', 'blank', 'empty'], type: 'Issue', category: 'Technical' },
  { keywords: ['how to', 'how do', 'what is', 'can i', 'is it possible', 'clarification', 'process', 'policy', 'procedure'], type: 'Query', category: 'Functional' },
  { keywords: ['database', 'server', 'api', 'code', 'deployment', 'performance', 'integration', 'security', 'network', 'software', 'system', 'application', 'portal', 'website', 'module', 'button', 'link', 'menu', 'option', 'page', 'screen', 'form', 'field', 'submit', 'click', 'access', 'load', 'display', 'open', 'download', 'upload', 'save'], type: 'Issue', category: 'Technical' },
  { keywords: ['leave', 'salary', 'reimbursement', 'hr', 'lta', 'medical', 'attendance', 'employee', 'joining', 'onboarding'], type: 'Query', category: 'Functional' },
];

// Department/Function classification rules for IITH
const departmentRules = [
  { 
    department: 'Academics', 
    keywords: ['course', 'class', 'lecture', 'professor', 'faculty', 'syllabus', 'assignment', 'grade', 'marks', 'cgpa', 'semester', 'degree', 'phd', 'thesis', 'research', 'curriculum', 'credits', 'prerequisite', 'elective', 'core', 'minor', 'major', 'project', 'presentation', 'viva', 'advisor', 'guide']
  },
  { 
    department: 'Hostel', 
    keywords: ['hostel', 'room', 'accommodation', 'warden', 'roommate', 'dorm', 'dormitory', 'block', 'wing', 'floor', 'allotment', 'room change', 'mattress', 'bedding', 'cupboard', 'visitor']
  },
  { 
    department: 'Mess', 
    keywords: ['food', 'canteen', 'mess', 'meal', 'breakfast', 'lunch', 'dinner', 'catering', 'menu', 'tiffin', 'snacks', 'tea', 'coffee', 'dining', 'caterer', 'quality', 'hygiene']
  },
  { 
    department: 'Guesthouse', 
    keywords: ['guest', 'guesthouse', 'guest house', 'visitor accommodation', 'booking', 'stay', 'parent', 'visitor room', 'tariff']
  },
  { 
    department: 'Examination', 
    keywords: ['exam', 'test', 'paper', 'result', 'hall ticket', 'seating', 'schedule', 'evaluation', 'answer sheet', 'revaluation', 'supplementary', 'backlog', 'quiz', 'midterm', 'endterm', 'viva']
  },
  { 
    department: 'Finance', 
    keywords: ['budget', 'grant', 'fund', 'reimbursement', 'travel', 'advance', 'expenditure', 'account', 'claim', 'bill', 'invoice', 'settlement', 'contingency', 'project fund']
  },
  { 
    department: 'Fees', 
    keywords: ['fee', 'payment', 'scholarship', 'tuition', 'dues', 'receipt', 'fee structure', 'installment', 'penalty', 'late fee', 'fee waiver', 'refund']
  },
  { 
    department: 'Student Services', 
    keywords: ['id card', 'certificate', 'bonafide', 'transcript', 'library', 'verification', 'no dues', 'migration', 'character certificate', 'degree certificate', 'provisional', 'convocation', 'alumni']
  },
  { 
    department: 'Sports', 
    keywords: ['gym', 'sports', 'fitness', 'ground', 'court', 'tournament', 'match', 'cricket', 'football', 'badminton', 'tennis', 'basketball', 'volleyball', 'swimming', 'athletics', 'yoga', 'equipment']
  },
  { 
    department: 'Hospital', 
    keywords: ['medical', 'health', 'doctor', 'clinic', 'hospital', 'ambulance', 'medicine', 'sick', 'fever', 'injury', 'treatment', 'prescription', 'pharmacy', 'emergency', 'first aid', 'checkup', 'vaccination']
  },
  { 
    department: 'Maintenance', 
    keywords: ['repair', 'maintenance', 'electric', 'electrical', 'plumbing', 'ac', 'air conditioning', 'furniture', 'cleaning', 'wifi', 'internet', 'lan', 'water', 'leakage', 'fan', 'light', 'bulb', 'switch', 'socket', 'door', 'window', 'lock', 'key', 'pest', 'carpenter', 'civil']
  },
  { 
    department: 'General', 
    keywords: [] // Default fallback
  }
];

// Emotional analysis keywords and their priority impact
const emotionRules = [
  { 
    emotion: 'Distressed', 
    keywords: ['urgent', 'emergency', 'critical', 'asap', 'immediately', 'desperate', 'stuck', 'blocked', 'cannot work', 'deadline', 'help me', 'please help'],
    emoji: '😰',
    priorityBoost: 2,
    color: 'text-destructive'
  },
  { 
    emotion: 'Frustrated', 
    keywords: ['frustrated', 'annoying', 'annoyed', 'ridiculous', 'unacceptable', 'waste of time', 'again', 'still not', 'keeps happening', 'multiple times', 'fed up'],
    emoji: '😤',
    priorityBoost: 2,
    color: 'text-warning'
  },
  { 
    emotion: 'Angry', 
    keywords: ['angry', 'furious', 'outraged', 'terrible', 'worst', 'unbelievable', 'disgusted', 'horrible', 'pathetic', 'useless'],
    emoji: '😠',
    priorityBoost: 2,
    color: 'text-destructive'
  },
  { 
    emotion: 'Worried', 
    keywords: ['worried', 'concerned', 'anxious', 'nervous', 'uncertain', 'unsure', 'afraid', 'scared', 'risk', 'might lose'],
    emoji: '😟',
    priorityBoost: 1,
    color: 'text-warning'
  },
  { 
    emotion: 'Confused', 
    keywords: ['confused', 'dont understand', 'unclear', 'lost', 'no idea', 'makes no sense', 'bewildered', 'puzzled'],
    emoji: '😕',
    priorityBoost: 0,
    color: 'text-info'
  },
  { 
    emotion: 'Neutral', 
    keywords: [],
    emoji: '😐',
    priorityBoost: 0,
    color: 'text-muted-foreground'
  }
];

const priorityLevels = ['Low', 'Medium', 'High', 'Critical'];

const WIZARD_STEPS = [
  { id: 1, title: 'Describe', description: 'Tell us about your issue' },
  { id: 2, title: 'Review', description: 'Verify AI classification' },
  { id: 3, title: 'Complete', description: 'Ticket submitted' },
];

export default function TicketCreation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createTicket, currentUser, getMyTickets } = useTickets();
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'create');
  const [wizardStep, setWizardStep] = useState(1);
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classification, setClassification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const myTickets = getMyTickets();

  const analyzeContent = (content) => {
    const lowerContent = content.toLowerCase();
    let bestMatch = { type: 'Query', category: 'Functional', score: 0, matchedKeywords: [] };
    
    // Type and Category classification
    for (const rule of classificationRules) {
      const matchedKeywords = rule.keywords.filter(keyword => 
        lowerContent.includes(keyword)
      );
      
      if (matchedKeywords.length > bestMatch.score) {
        bestMatch = { 
          type: rule.type, 
          category: rule.category, 
          score: matchedKeywords.length,
          matchedKeywords 
        };
      }
    }
    
    // Department/Function classification
    let detectedDepartment = { department: 'General', score: 0, matchedKeywords: [] };
    
    for (const rule of departmentRules) {
      if (rule.keywords.length === 0) continue;
      
      const matchedKeywords = rule.keywords.filter(keyword => 
        lowerContent.includes(keyword)
      );
      
      if (matchedKeywords.length > detectedDepartment.score) {
        detectedDepartment = {
          department: rule.department,
          score: matchedKeywords.length,
          matchedKeywords
        };
      }
    }
    
    // Emotional analysis
    let detectedEmotion = emotionRules[emotionRules.length - 1]; // Default to Neutral
    let emotionScore = 0;
    let emotionKeywords = [];
    
    for (const rule of emotionRules) {
      if (rule.keywords.length === 0) continue;
      
      const matchedKeywords = rule.keywords.filter(keyword => 
        lowerContent.includes(keyword)
      );
      
      if (matchedKeywords.length > emotionScore) {
        emotionScore = matchedKeywords.length;
        detectedEmotion = rule;
        emotionKeywords = matchedKeywords;
      }
    }
    
    // Calculate base priority
    let basePriorityIndex = bestMatch.type === 'Issue' ? 2 : 1; // High for Issue, Medium for Query
    
    // Boost priority based on emotion
    let finalPriorityIndex = Math.min(basePriorityIndex + detectedEmotion.priorityBoost, 3);
    
    // Routing: Technical → DISHA Support Center, Non-Technical → IITH Support Service Center
    // If department cannot be determined (General), route to DISHA Support Center
    let supportCenter;
    if (bestMatch.category === 'Technical' || detectedDepartment.department === 'General') {
      supportCenter = 'DISHA Support Center';
    } else {
      supportCenter = 'IITH Support Service Center';
    }
    
    // Build explanation
    const explanation = {
      typeReason: bestMatch.matchedKeywords.length > 0 
        ? `Detected keywords: "${bestMatch.matchedKeywords.slice(0, 3).join('", "')}"${bestMatch.matchedKeywords.length > 3 ? '...' : ''}`
        : 'Default classification based on content analysis',
      departmentReason: detectedDepartment.matchedKeywords.length > 0
        ? `Detected: "${detectedDepartment.matchedKeywords.slice(0, 3).join('", "')}"${detectedDepartment.matchedKeywords.length > 3 ? '...' : ''}`
        : 'Assigned to General department',
      emotionReason: emotionKeywords.length > 0
        ? `Detected: "${emotionKeywords.slice(0, 3).join('", "')}"${emotionKeywords.length > 3 ? '...' : ''}`
        : 'No strong emotional indicators found',
      priorityReason: detectedEmotion.priorityBoost > 0
        ? `Elevated due to ${detectedEmotion.emotion.toLowerCase()} sentiment`
        : `Standard priority for ${bestMatch.type.toLowerCase()}`
    };
    
    return {
      type: bestMatch.type,
      category: bestMatch.category,
      department: detectedDepartment.department,
      assignedRole: supportCenter,
      priority: priorityLevels[finalPriorityIndex],
      emotion: {
        name: detectedEmotion.emotion,
        emoji: detectedEmotion.emoji,
        color: detectedEmotion.color
      },
      confidence: Math.min(95, 70 + bestMatch.score * 5 + detectedDepartment.score * 3 + emotionScore * 3),
      explanation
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
    setWizardStep(2);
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
      department: classification.department,
      priority: classification.priority,
      assignedRole: classification.assignedRole,
      requester: {
        name: currentUser.name,
        department: currentUser.department,
        email: currentUser.email
      },
      attachments: files.map(f => f.name)
    });
    
    setCreatedTicket(ticket);
    setIsSubmitting(false);
    setWizardStep(3);
    toast.success('Ticket created successfully!');
  };

  const handleFileUpload = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setWizardStep(1);
    setDescription('');
    setTitle('');
    setFiles([]);
    setClassification(null);
    setCreatedTicket(null);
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
    <div className="max-w-4xl mx-auto space-y-6">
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
      <Tabs value={activeTab} onValueChange={(val) => {
        setActiveTab(val);
        if (val === 'create') resetForm();
      }}>
        <TabsList className="w-full justify-start border-b border-border rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger 
            value="create" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-secondary data-[state=active]:bg-transparent px-4 py-3"
          >
            Create Ticket
          </TabsTrigger>
          <TabsTrigger 
            value="history" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-secondary data-[state=active]:bg-transparent px-4 py-3"
          >
            My Tickets ({myTickets.length})
          </TabsTrigger>
        </TabsList>

        {/* Create Ticket Tab - Wizard Based */}
        <TabsContent value="create" className="mt-6">
          {/* Wizard Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {WIZARD_STEPS.map((step, index) => (
                <React.Fragment key={step.id}>
                  <div className="flex items-center gap-3">
                    <div className={`
                      flex items-center justify-center w-10 h-10 rounded-full font-semibold text-sm
                      transition-all duration-300
                      ${wizardStep >= step.id 
                        ? 'bg-secondary text-secondary-foreground' 
                        : 'bg-muted text-muted-foreground'
                      }
                    `}>
                      {wizardStep > step.id ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <div className="hidden sm:block">
                      <p className={`text-sm font-medium ${wizardStep >= step.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                  {index < WIZARD_STEPS.length - 1 && (
                    <div className={`
                      flex-1 h-0.5 mx-4 rounded-full
                      ${wizardStep > step.id ? 'bg-secondary' : 'bg-border'}
                    `} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Describe Issue */}
            {wizardStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-0 shadow-card">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-secondary/10">
                        <Sparkles className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-display">Describe Your Issue or Query</CardTitle>
                        <CardDescription>
                          DISHA AI will analyze and classify your request
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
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
                        onChange={(e) => setDescription(e.target.value)}
                        className="min-h-[180px] resize-none"
                      />
                      <p className="text-xs text-muted-foreground">
                        Be specific - include error messages, steps to reproduce, or exact questions.
                      </p>
                    </div>

                    {/* File Upload */}
                    <div className="space-y-2">
                      <Label>Attachments (optional)</Label>
                      <div className="border-2 border-dashed border-border rounded-lg p-5 hover:border-secondary/50 transition-colors">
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
                            PNG, JPG, PDF up to 10MB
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

                    {/* Info Box */}
                    <div className="p-4 bg-secondary-soft/50 rounded-lg border border-secondary/20">
                      <div className="flex gap-3">
                        <Sparkles className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-medium text-foreground mb-1">DISHA AI Classification</p>
                          <p className="text-muted-foreground">
                            Once you click &quot;Analyze,&quot; DISHA AI will identify whether this is an Issue or Query, 
                            classify it as Technical or Functional, detect the emotional tone of your message, 
                            and prioritize accordingly.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-border">
                      <Button 
                        onClick={handleAnalyze}
                        disabled={!description.trim() || isAnalyzing}
                        className="gap-2 min-w-[160px]"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            Analyze & Continue
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Step 2: Review Classification */}
            {wizardStep === 2 && classification && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-0 shadow-card">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-success/10">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-display">Review Classification</CardTitle>
                        <CardDescription>
                          Verify the AI analysis before submitting your ticket
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    {/* Classification Result */}
                    <div className="p-4 bg-success-soft/50 rounded-lg border border-success/20">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-success" />
                          <span className="font-medium text-foreground">Analysis Complete</span>
                        </div>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="secondary" className="bg-success/20 text-success cursor-help gap-1">
                                <Info className="h-3 w-3" />
                                {classification.confidence}% confident
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="max-w-xs p-4 bg-popover border border-border shadow-lg">
                              <div className="space-y-3">
                                <p className="font-semibold text-popover-foreground text-sm">How DISHA AI classified this:</p>
                                <div className="space-y-2.5 text-sm">
                                  <div className="flex flex-col gap-0.5">
                                    <span className="text-muted-foreground text-xs font-medium">Type/Category</span>
                                    <span className="text-popover-foreground">{classification.explanation?.typeReason}</span>
                                  </div>
                                  <div className="flex flex-col gap-0.5">
                                    <span className="text-muted-foreground text-xs font-medium">Sentiment</span>
                                    <span className="text-popover-foreground">{classification.explanation?.emotionReason}</span>
                                  </div>
                                  <div className="flex flex-col gap-0.5">
                                    <span className="text-muted-foreground text-xs font-medium">Priority</span>
                                    <span className="text-popover-foreground">{classification.explanation?.priorityReason}</span>
                                  </div>
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Type</p>
                          <Badge variant="outline" className="gap-1.5 text-sm py-1">
                            {classification.type === 'Issue' ? (
                              <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5 text-info" />
                            )}
                            {classification.type}
                          </Badge>
                        </div>
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Category</p>
                          <Badge variant="outline" className="gap-1.5 text-sm py-1">
                            {classification.category === 'Technical' ? '⚙️' : '🧩'}
                            {classification.category}
                          </Badge>
                        </div>
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Sentiment</p>
                          <Badge variant="outline" className={`gap-1.5 text-sm py-1 ${classification.emotion?.color}`}>
                            <span>{classification.emotion?.emoji}</span>
                            {classification.emotion?.name}
                          </Badge>
                        </div>
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Priority</p>
                          <Badge 
                            className={`text-sm py-1 ${
                              classification.priority === 'Critical'
                                ? 'bg-destructive text-destructive-foreground'
                                : classification.priority === 'High' 
                                  ? 'bg-warning text-warning-foreground' 
                                  : classification.priority === 'Medium'
                                    ? 'bg-info text-info-foreground'
                                    : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {classification.priority}
                          </Badge>
                        </div>
                        <div className="p-3 bg-background rounded-lg">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Route To</p>
                          <span className="text-sm font-medium text-secondary">
                            {classification.assignedRole}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ticket Preview */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Ticket Preview</h4>
                      <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Title</p>
                          <p className="text-foreground font-medium">{title || description.slice(0, 60) + '...'}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Description</p>
                          <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>
                        </div>
                        {files.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Attachments</p>
                            <p className="text-sm text-muted-foreground">{files.length} file(s) attached</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Routing Info */}
                    <div className="p-4 bg-secondary-soft/50 rounded-lg border border-secondary/20">
                      <p className="text-sm text-foreground">
                        <span className="font-medium">📌 Routing:</span> This ticket will be assigned to{' '}
                        <span className="font-semibold text-secondary">{classification.assignedRole}</span> for resolution.
                        Expected response time: <span className="font-medium">Within 24 hours</span>
                      </p>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-border">
                      <Button 
                        variant="outline" 
                        onClick={() => setWizardStep(1)}
                        className="gap-2"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Edit
                      </Button>
                      <Button 
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="gap-2 min-w-[160px]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            Submit Ticket
                            <CheckCircle2 className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Step 3: Success */}
            {wizardStep === 3 && createdTicket && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-0 shadow-card">
                  <CardContent className="p-8">
                    <div className="text-center max-w-md mx-auto">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', duration: 0.5, delay: 0.1 }}
                        className="mx-auto w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-6"
                      >
                        <CheckCircle2 className="h-8 w-8 text-success" />
                      </motion.div>

                      <h3 className="text-2xl font-display font-bold text-foreground mb-2">
                        Ticket Created Successfully!
                      </h3>
                      <p className="text-muted-foreground mb-8">
                        Your ticket has been submitted and routed to the appropriate team.
                      </p>

                      <div className="p-4 bg-muted/30 rounded-lg text-left mb-6 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Ticket ID</span>
                          <Badge variant="secondary" className="font-mono text-secondary">{createdTicket.id}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Assigned To</span>
                          <span className="text-sm font-medium">{createdTicket.assignedRole}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Expected Response</span>
                          <span className="text-sm font-medium">Within 24 hours</span>
                        </div>
                      </div>

                      <div className="flex gap-3 justify-center">
                        <Button variant="outline" onClick={resetForm}>
                          Create Another
                        </Button>
                        <Button 
                          onClick={() => navigate(`/ticket/${createdTicket.id}`)}
                          className="gap-2"
                        >
                          View Ticket
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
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
                    className="mt-2 text-secondary"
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
