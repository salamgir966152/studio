"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { EditorToolbar } from '@/components/EditorToolbar';
import { RevisionItem } from '@/components/RevisionItem';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, 
  History, 
  Info, 
  CheckCircle2, 
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { grammarAndSpellingCorrection, GrammarAndSpellingCorrectionOutput } from '@/ai/flows/grammar-and-spelling-correction-flow';
import { enhanceClarity } from '@/ai/flows/clarity-enhancement';
import { styleImprovement } from '@/ai/flows/style-improvement';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function ProEditPage() {
  const [text, setText] = useState<string>('');
  const [corrections, setCorrections] = useState<GrammarAndSpellingCorrectionOutput['corrections']>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const emptySuggestionsImg = PlaceHolderImages.find(img => img.id === 'empty-suggestions');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleCheckGrammar = async () => {
    if (!text.trim()) return;
    setIsProcessing(true);
    try {
      const result = await grammarAndSpellingCorrection({ text });
      setCorrections(result.corrections);
      if (result.corrections.length === 0) {
        toast({ title: "No errors found", description: "Your text looks great!" });
      } else {
        toast({ title: "Analysis complete", description: `Found ${result.corrections.length} suggestions.` });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to check grammar." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEnhanceClarity = async () => {
    if (!text.trim()) return;
    setIsProcessing(true);
    try {
      const result = await enhanceClarity({ text });
      setText(result.enhancedText);
      toast({ title: "Clarity Enhanced", description: "Rephrased for better readability." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to enhance clarity." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImproveStyle = async (style: string) => {
    if (!text.trim()) return;
    setIsProcessing(true);
    try {
      const result = await styleImprovement({ text, style });
      setText(result.improvedText);
      toast({ title: `Style: ${style}`, description: `Text revised to be more ${style}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to improve style." });
    } finally {
      setIsProcessing(false);
    }
  };

  const applyCorrection = (original: string, suggestion: string, index: number) => {
    const newText = text.replace(original, suggestion);
    setText(newText);
    const newCorrections = [...corrections];
    newCorrections.splice(index, 1);
    setCorrections(newCorrections);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "edited-text-proedit.txt";
    document.body.appendChild(element);
    element.click();
    toast({ title: "Download started" });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setText(content);
        toast({ title: "File uploaded successfully" });
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    setText('');
    setCorrections([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Brand Header */}
      <header className="border-b bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg shadow-sm">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">ProEdit <span className="text-accent">India</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">AI Writing Studio</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <a href="#" className="hover:text-primary transition-colors">Workspace</a>
          <a href="#" className="hover:text-primary transition-colors">Resources</a>
          <Button variant="outline" size="sm" className="gap-2 border-primary/20 hover:border-primary">
            Support <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-76px)] overflow-hidden">
        {/* Editor Area */}
        <div className="flex-1 flex flex-col relative border-r bg-white shadow-inner">
          <EditorToolbar 
            onCheckGrammar={handleCheckGrammar}
            onEnhanceClarity={handleEnhanceClarity}
            onImproveStyle={handleImproveStyle}
            onDownload={handleDownload}
            onUpload={handleFileUpload}
            isProcessing={isProcessing}
            hasContent={text.length > 0}
            onReset={handleReset}
          />
          
          <div className="flex-1 p-8 md:p-12 overflow-auto bg-[#FAFAFC]">
            <div className="max-w-3xl mx-auto w-full min-h-full bg-white rounded-xl shadow-xl border border-border/40 p-10 relative">
              <div className="absolute top-4 left-4 flex items-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                <FileText className="h-3 w-3 text-primary" />
                Document Workspace
              </div>
              <Textarea 
                placeholder="Start typing or upload a text file to begin..."
                className="w-full min-h-[400px] text-lg leading-relaxed border-none focus-visible:ring-0 resize-none p-0 bg-transparent placeholder:text-muted-foreground/30 mt-6"
                value={text}
                onChange={handleTextChange}
              />
            </div>
          </div>

          <div className="p-4 border-t bg-white flex items-center justify-between text-xs text-muted-foreground font-medium">
            <div className="flex items-center gap-4">
              <span>Words: {text.trim() ? text.trim().split(/\s+/).length : 0}</span>
              <span>Characters: {text.length}</span>
            </div>
            <div className="flex items-center gap-2 text-primary/60">
              <CheckCircle2 className="h-3 w-3" />
              Auto-save enabled
            </div>
          </div>
        </div>

        {/* Sidebar for Revisions */}
        <aside className="w-full md:w-[380px] bg-background flex flex-col border-l">
          <div className="p-4 border-b bg-white flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-sm text-foreground">Review Suggestions</h2>
            {corrections.length > 0 && (
              <span className="ml-auto bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-full font-bold">
                {corrections.length}
              </span>
            )}
          </div>

          <ScrollArea className="flex-1 p-4 bg-[#F8F9FA]">
            {corrections.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
                {emptySuggestionsImg && (
                  <div className="relative w-48 h-32 rounded-lg overflow-hidden shadow-md">
                    <Image 
                      src={emptySuggestionsImg.imageUrl} 
                      alt={emptySuggestionsImg.description}
                      fill
                      className="object-cover"
                      data-ai-hint={emptySuggestionsImg.imageHint}
                    />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-sm text-foreground">No active suggestions</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
                    Run the "Fix Grammar" tool to see AI-powered suggestions here.
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleCheckGrammar} 
                  disabled={isProcessing || !text.trim()}
                  className="mt-2 border-primary/20 hover:border-primary text-primary"
                >
                  Analyze Text
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest px-1">
                  Identified Improvements
                </p>
                {corrections.map((item, idx) => (
                  <RevisionItem 
                    key={`${idx}-${item.original}`}
                    original={item.original}
                    suggestion={item.suggestion}
                    reason={item.reason}
                    onApply={() => applyCorrection(item.original, item.suggestion, idx)}
                  />
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-6 bg-white border-t">
            <Card className="bg-primary/5 border-primary/10 shadow-none">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <Info className="h-3.5 w-3.5" />
                  AI Intelligence
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  ProEdit uses Gemini 2.5 Flash to ensure your writing is clear, professional, and impactful.
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>
      </main>
    </div>
  );
}