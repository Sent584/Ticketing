import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  Loader2,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  FileText,
  Trash2,
  Info
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { toast } from 'sonner';
import { useTickets } from '../../context/TicketContext';

const classificationRules = [
  { keywords: ['error', 'bug', 'crash', 'fail', 'broken', 'not working', '403', '404', '500', 'timeout', 'login', 'sso', 'password'], type: 'Issue', category: 'Technical' },
  { keywords: ['how to', 'how do', 'what is', 'can i', 'is it possible', 'clarification', 'process', 'policy', 'procedure'], type: 'Query', category: 'Functional' },
  { keywords: ['database', 'server', 'api', 'code', 'deployment', 'performance', 'integration', 'security', 'network'], type: 'Issue', category: 'Technical' },
  { keywords: ['leave', 'salary', 'reimbursement', 'hr', 'lta', 'medical', 'attendance', 'employee', 'joining', 'onboarding'], type: 'Query', category: 'Functional' },
];

// Emotional analysis keywords
const emotionRules = [
  { emotion: 'Distressed', keywords: ['urgent', 'emergency', 'critical', 'asap', 'immediately', 'desperate', 'stuck', 'blocked', 'cannot work', 'deadline', 'help me', 'please help'], emoji: '😰', priorityBoost: 2, color: 'text-destructive' },
  { emotion: 'Frustrated', keywords: ['frustrated', 'annoying', 'annoyed', 'ridiculous', 'unacceptable', 'waste of time', 'again', 'still not', 'keeps happening', 'multiple times', 'fed up'], emoji: '😤', priorityBoost: 2, color: 'text-warning' },
  { emotion: 'Angry', keywords: ['angry', 'furious', 'outraged', 'terrible', 'worst', 'unbelievable', 'disgusted', 'horrible', 'pathetic', 'useless'], emoji: '😠', priorityBoost: 2, color: 'text-destructive' },
  { emotion: 'Worried', keywords: ['worried', 'concerned', 'anxious', 'nervous', 'uncertain', 'unsure', 'afraid', 'scared', 'risk', 'might lose'], emoji: '😟', priorityBoost: 1, color: 'text-warning' },
  { emotion: 'Confused', keywords: ['confused', 'dont understand', 'unclear', 'lost', 'no idea', 'makes no sense', 'bewildered', 'puzzled'], emoji: '😕', priorityBoost: 0, color: 'text-info' },
  { emotion: 'Neutral', keywords: [], emoji: '😐', priorityBoost: 0, color: 'text-muted-foreground' }
];

const priorityLevels = ['Low', 'Medium', 'High', 'Critical'];

export default function CreateTicketModal({ open, onOpenChange }) {
  const navigate = useNavigate();
  const { createTicket, currentUser } = useTickets();
  
  const [step, setStep] = useState(1);
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classification, setClassification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const analyzeContent = useCallback((content) => {
    const lowerContent = content.toLowerCase();
    
    let bestMatch = { type: 'Query', category: 'Functional', score: 0, matchedKeywords: [] };
    
    for (const rule of classificationRules) {
      const matchedKeywords = rule.keywords.filter(keyword => 
        lowerContent.includes(keyword)
      );
      
      if (matchedKeywords.length > bestMatch.score) {
        bestMatch = { type: rule.type, category: rule.category, score: matchedKeywords.length, matchedKeywords };
      }
    }
    
    // Emotional analysis
    let detectedEmotion = emotionRules[emotionRules.length - 1]; // Default to Neutral
    let emotionScore = 0;
    let emotionKeywords = [];
    
    for (const rule of emotionRules) {
      if (rule.keywords.length === 0) continue;
      const matchedKeywords = rule.keywords.filter(keyword => lowerContent.includes(keyword));
      if (matchedKeywords.length > emotionScore) {
        emotionScore = matchedKeywords.length;
        detectedEmotion = rule;
        emotionKeywords = matchedKeywords;
      }
    }
    
    // Calculate priority with emotion boost
    let basePriorityIndex = bestMatch.type === 'Issue' ? 2 : 1;
    let finalPriorityIndex = Math.min(basePriorityIndex + detectedEmotion.priorityBoost, 3);
    
    const assignedRole = bestMatch.category === 'Technical' 
      ? 'DISHA Support Executive' 
      : 'HR Support Executive';
    
    // Build explanation
    const explanation = {
      typeReason: bestMatch.matchedKeywords.length > 0 
        ? `Detected: "${bestMatch.matchedKeywords.slice(0, 3).join('", "')}"${bestMatch.matchedKeywords.length > 3 ? '...' : ''}`
        : 'Default classification',
      emotionReason: emotionKeywords.length > 0
        ? `Detected: "${emotionKeywords.slice(0, 3).join('", "')}"${emotionKeywords.length > 3 ? '...' : ''}`
        : 'No emotional indicators',
      priorityReason: detectedEmotion.priorityBoost > 0
        ? `Elevated due to ${detectedEmotion.emotion.toLowerCase()} sentiment`
        : `Standard for ${bestMatch.type.toLowerCase()}`
    };
    
    return {
      type: bestMatch.type,
      category: bestMatch.category,
      assignedRole,
      priority: priorityLevels[finalPriorityIndex],
      emotion: {
        name: detectedEmotion.emotion,
        emoji: detectedEmotion.emoji,
        color: detectedEmotion.color
      },
      confidence: Math.min(95, 70 + bestMatch.score * 5 + emotionScore * 3),
      explanation
    };
  }, []);

  const handleAnalyze = async () => {
    if (!description.trim()) {
      toast.error('Please describe your issue or query');
      return;
    }
    
    setIsAnalyzing(true);
    
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = analyzeContent(description);
    setClassification(result);
    
    // Auto-generate title if not provided
    if (!title.trim()) {
      const words = description.split(' ').slice(0, 8).join(' ');
      setTitle(words + (description.split(' ').length > 8 ? '...' : ''));
    }
    
    setIsAnalyzing(false);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!classification) return;
    
    setIsSubmitting(true);
    
    // Simulate submission delay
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
    
    setCreatedTicket(ticket);
    setIsSubmitting(false);
    setStep(3);
    toast.success('Ticket created successfully!');
  };

  const handleFileUpload = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const resetModal = () => {
    setStep(1);
    setDescription('');
    setTitle('');
    setFiles([]);
    setClassification(null);
    setCreatedTicket(null);
  };

  const handleClose = () => {
    resetModal();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 overflow-hidden">
        {/* Progress indicator */}
        <div className="flex items-center gap-2 px-6 pt-6">
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                s <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Describe Issue */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <DialogHeader className="pb-4">
                <DialogTitle className="text-xl font-display">Raise a Support Ticket</DialogTitle>
                <DialogDescription>
                  Describe your issue or query in detail. DISHA AI will analyze and classify your request.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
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
                    placeholder="Describe your issue or question in detail..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[160px] resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include relevant details like error messages, steps to reproduce, or specific questions.
                  </p>
                </div>

                {/* File Upload */}
                <div className="space-y-2">
                  <Label>Attachments (optional)</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 hover:border-primary/50 transition-colors">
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
                    </label>
                  </div>
                  
                  {files.length > 0 && (
                    <div className="space-y-2 mt-3">
                      {files.map((file, index) => (
                        <div 
                          key={index}
                          className="flex items-center gap-3 p-2 bg-muted/50 rounded-lg"
                        >
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm flex-1 truncate">{file.name}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7"
                            onClick={() => removeFile(index)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Context Info */}
                <Card className="bg-muted/30 border-0">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-sm">
                        <p className="font-medium text-foreground">AI-Powered Classification</p>
                        <p className="text-muted-foreground">
                          Our system will automatically identify whether this is an Issue or Query, 
                          classify it as Technical or Functional, and route it to the right team.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAnalyze}
                  disabled={!description.trim() || isAnalyzing}
                  className="gap-2"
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
            </motion.div>
          )}

          {/* Step 2: Review Classification */}
          {step === 2 && classification && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <DialogHeader className="pb-4">
                <DialogTitle className="text-xl font-display">Review Classification</DialogTitle>
                <DialogDescription>
                  DISHA AI has analyzed your request. Review the classification before submitting.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Classification Result */}
                <Card className="border-2 border-success/30 bg-success-soft/30">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 rounded-full bg-success/20">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">Classification Complete</p>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <p className="text-sm text-muted-foreground cursor-help inline-flex items-center gap-1">
                                <Info className="h-3 w-3" />
                                Confidence: {classification.confidence}%
                              </p>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="max-w-xs p-3">
                              <div className="space-y-2 text-xs">
                                <p className="font-semibold">How DISHA AI classified this:</p>
                                <div className="space-y-1">
                                  <p><span className="text-muted-foreground">Type:</span> {classification.explanation?.typeReason}</p>
                                  <p><span className="text-muted-foreground">Sentiment:</span> {classification.explanation?.emotionReason}</p>
                                  <p><span className="text-muted-foreground">Priority:</span> {classification.explanation?.priorityReason}</p>
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</p>
                        <Badge variant="outline" className="gap-1.5 text-sm py-1">
                          {classification.type === 'Issue' ? (
                            <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                          ) : (
                            <HelpCircle className="h-3.5 w-3.5 text-info" />
                          )}
                          {classification.type}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</p>
                        <Badge variant="outline" className="gap-1.5 text-sm py-1">
                          {classification.category === 'Technical' ? '⚙️' : '🧩'}
                          {classification.category}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sentiment</p>
                        <Badge variant="outline" className={`gap-1.5 text-sm py-1 ${classification.emotion?.color}`}>
                          <span>{classification.emotion?.emoji}</span>
                          {classification.emotion?.name}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Priority</p>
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
                      <div className="space-y-1 col-span-2">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Assigned To</p>
                        <Badge variant="secondary" className="text-sm py-1">
                          {classification.assignedRole}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Ticket Preview */}
                <div className="space-y-3">
                  <Label className="text-muted-foreground">Ticket Preview</Label>
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</p>
                        <p className="text-foreground font-medium">{title || description.slice(0, 50) + '...'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</p>
                        <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>
                      </div>
                      {files.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Attachments</p>
                          <p className="text-sm text-muted-foreground">{files.length} file(s)</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Routing Info */}
                <div className="p-4 bg-primary-soft/50 rounded-lg">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">📌 Routing:</span> This ticket will be assigned to{' '}
                    <span className="font-semibold text-primary">{classification.assignedRole}</span> for resolution.
                  </p>
                </div>
              </div>

              <div className="flex justify-between gap-3 mt-6 pt-4 border-t border-border">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="gap-2"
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
            </motion.div>
          )}

          {/* Step 3: Success */}
          {step === 3 && createdTicket && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 text-center"
            >
              <div className="py-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', duration: 0.5 }}
                  className="mx-auto w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-4"
                >
                  <CheckCircle2 className="h-8 w-8 text-success" />
                </motion.div>

                <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                  Ticket Created Successfully!
                </h3>
                <p className="text-muted-foreground mb-6">
                  Your ticket has been submitted and routed to the appropriate team.
                </p>

                <Card className="text-left mb-6">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Ticket ID</span>
                      <Badge variant="secondary" className="font-mono">{createdTicket.id}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Assigned To</span>
                      <span className="text-sm font-medium">{createdTicket.assignedRole}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Expected Response</span>
                      <span className="text-sm font-medium">Within 24 hours</span>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={handleClose}>
                    Close
                  </Button>
                  <Button 
                    onClick={() => {
                      handleClose();
                      navigate(`/ticket/${createdTicket.id}`);
                    }}
                    className="gap-2"
                  >
                    View Ticket
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
