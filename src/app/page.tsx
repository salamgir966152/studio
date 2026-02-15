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
  ArrowUpRight,
  Image as ImageIcon,
  Type as TypeIcon,
  Sparkles,
  Download,
  Trash2,
  Maximize
} from 'lucide-react';
import { grammarAndSpellingCorrection, GrammarAndSpellingCorrectionOutput } from '@/ai/flows/grammar-and-spelling-correction-flow';
import { enhanceClarity } from '@/ai/flows/clarity-enhancement';
import { styleImprovement } from '@/ai/flows/style-improvement';
import { editImage } from '@/ai/flows/image-edit-flow';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function ProEditPage() {
  const [text, setText] = useState<string>('');
  const [corrections, setCorrections] = useState<GrammarAndSpellingCorrectionOutput['corrections']>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('text');
  
  // Image states
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  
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

  const handleImageEdit = async (prompt: string) => {
    if (!sourceImage) return;
    setIsProcessing(true);
    try {
      // Extract base64 part
      const base64 = sourceImage.split(',')[1];
      const result = await editImage({ 
        imageBuffer: base64, 
        prompt,
        mimeType: sourceImage.split(';')[0].split(':')[1]
      });
      setEditedImage(result.imageUrl);
      toast({ title: "Image processed", description: "AI editing complete." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to edit image." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSourceImage(e.target?.result as string);
        setEditedImage(null);
        toast({ title: "Image uploaded" });
      };
      reader.readAsDataURL(file);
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
    if (activeTab === 'text') {
      const element = document.createElement("a");
      const file = new Blob([text], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = "edited-text-proedit.txt";
      document.body.appendChild(element);
      element.click();
    } else if (editedImage) {
      const link = document.createElement('a');
      link.href = editedImage;
      link.download = 'proedit-ai-photo.png';
      link.click();
    }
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
    if (activeTab === 'text') {
      setText('');
      setCorrections([]);
    } else {
      setSourceImage(null);
      setEditedImage(null);
    }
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
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">AI Writing & Visual Studio</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-muted p-1 rounded-lg">
            <TabsList className="bg-transparent h-8">
              <TabsTrigger value="text" className="data-[state=active]:bg-white h-full px-4 gap-2 text-xs font-semibold">
                <TypeIcon className="h-3 w-3" /> Text
              </TabsTrigger>
              <TabsTrigger value="visual" className="data-[state=active]:bg-white h-full px-4 gap-2 text-xs font-semibold">
                <ImageIcon className="h-3 w-3" /> Visual
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground ml-4">
            <Button variant="outline" size="sm" className="gap-2 border-primary/20 hover:border-primary">
              Support <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-76px)] overflow-hidden">
        {/* Editor Area */}
        <div className="flex-1 flex flex-col relative border-r bg-white shadow-inner">
          {activeTab === 'text' ? (
            <>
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
            </>
          ) : (
            <div className="flex-1 flex flex-col bg-[#F4F4F7]">
               <div className="sticky top-0 z-30 flex items-center justify-between p-2 px-4 border-b bg-white/80 backdrop-blur-md">
                 <div className="flex items-center gap-2">
                   <div className="relative cursor-pointer">
                      <input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer w-24" 
                        onChange={handleImageUpload}
                        accept="image/*"
                      />
                      <Button variant="outline" size="sm" className="gap-2">
                        <ImageIcon className="h-4 w-4" /> Upload Photo
                      </Button>
                   </div>
                   {sourceImage && (
                     <>
                      <Button 
                        variant="default" 
                        size="sm" 
                        className="bg-primary hover:bg-primary/90 gap-2"
                        onClick={() => handleImageEdit("remove background completely, high resolution studio finish")}
                        disabled={isProcessing}
                      >
                        <Trash2 className="h-4 w-4" /> Remove BG
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="gap-2"
                        onClick={() => handleImageEdit("enhance photo quality to 4K resolution style, improve sharpess and lighting")}
                        disabled={isProcessing}
                      >
                        <Maximize className="h-4 w-4" /> 4K Enhance
                      </Button>
                      <Button variant="ghost" size="icon" onClick={handleReset} className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                     </>
                   )}
                 </div>
                 {editedImage && (
                    <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
                      <Download className="h-4 w-4" /> Download Result
                    </Button>
                 )}
               </div>

               <div className="flex-1 p-8 overflow-auto flex flex-col items-center gap-8">
                  {!sourceImage ? (
                    <div className="w-full max-w-xl aspect-video bg-white rounded-2xl border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center text-center p-12 space-y-4 shadow-sm">
                      <div className="p-4 bg-primary/5 rounded-full">
                        <ImageIcon className="h-12 w-12 text-primary/40" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold">AI Visual Studio</h3>
                        <p className="text-sm text-muted-foreground max-w-xs mx-auto">Upload a photo to remove backgrounds or enhance to 4K quality with professional AI precision.</p>
                      </div>
                      <div className="relative cursor-pointer">
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                        <Button className="bg-primary hover:bg-primary/90">Select Image</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Original Image</p>
                        <div className="relative aspect-square bg-white rounded-xl shadow-lg overflow-hidden border">
                          <Image src={sourceImage} alt="Original" fill className="object-contain" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Processed Result</p>
                        <div className="relative aspect-square bg-white rounded-xl shadow-lg overflow-hidden border flex items-center justify-center">
                          {isProcessing ? (
                            <div className="flex flex-col items-center gap-3">
                              <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                              <span className="text-sm font-medium text-muted-foreground">AI Processing 4K...</span>
                            </div>
                          ) : editedImage ? (
                            <Image src={editedImage} alt="Edited" fill className="object-contain" />
                          ) : (
                            <div className="text-center p-8">
                              <p className="text-sm text-muted-foreground italic">Select a tool above to begin AI processing.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
               </div>
            </div>
          )}

          <div className="p-4 border-t bg-white flex items-center justify-between text-xs text-muted-foreground font-medium">
            <div className="flex items-center gap-4">
              {activeTab === 'text' ? (
                <>
                  <span>Words: {text.trim() ? text.trim().split(/\s+/).length : 0}</span>
                  <span>Characters: {text.length}</span>
                </>
              ) : (
                <span>Photo Studio Mode (4K Enabled)</span>
              )}
            </div>
            <div className="flex items-center gap-2 text-primary/60">
              <CheckCircle2 className="h-3 w-3" />
              Gemini Pro Integrated
            </div>
          </div>
        </div>

        {/* Sidebar for Revisions */}
        <aside className="w-full md:w-[380px] bg-background flex flex-col border-l">
          <div className="p-4 border-b bg-white flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-sm text-foreground">
              {activeTab === 'text' ? 'Review Suggestions' : 'Studio Logs'}
            </h2>
          </div>

          <ScrollArea className="flex-1 p-4 bg-[#F8F9FA]">
            {activeTab === 'text' ? (
              corrections.length === 0 ? (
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
              )
            ) : (
              <div className="space-y-6 p-4">
                 <div className="bg-white p-4 rounded-xl border shadow-sm space-y-2">
                    <p className="text-[10px] font-bold text-primary uppercase">Studio Info</p>
                    <h4 className="text-sm font-bold">Precision Editing</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Our 4K AI model focuses on edge detection and color correction to ensure the highest quality background removal.
                    </p>
                 </div>
                 <div className="bg-white p-4 rounded-xl border shadow-sm space-y-2">
                    <p className="text-[10px] font-bold text-accent uppercase">History</p>
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                         <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                         No recent edits
                      </div>
                    </div>
                 </div>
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
                  ProEdit uses Gemini 2.5 Flash to ensure your {activeTab === 'text' ? 'writing' : 'photos'} are professional and high-impact.
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>
      </main>
    </div>
  );
}
