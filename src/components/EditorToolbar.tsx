
"use client"

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  FileText, 
  Download, 
  Type, 
  Languages, 
  Eye, 
  Upload,
  RotateCcw
} from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface EditorToolbarProps {
  onCheckGrammar: () => void;
  onEnhanceClarity: () => void;
  onImproveStyle: (style: string) => void;
  onDownload: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isProcessing: boolean;
  hasContent: boolean;
  onReset: () => void;
}

export function EditorToolbar({ 
  onCheckGrammar, 
  onEnhanceClarity, 
  onImproveStyle, 
  onDownload, 
  onUpload,
  isProcessing,
  hasContent,
  onReset
}: EditorToolbarProps) {
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between p-2 px-4 border-b bg-white/80 backdrop-blur-md">
      <div className="flex items-center gap-1">
        <TooltipProvider>
          <div className="flex items-center border-r pr-2 mr-2 gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative cursor-pointer">
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer w-10" 
                    onChange={onUpload}
                    accept=".txt"
                  />
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>Upload .txt file</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={onDownload} disabled={!hasContent}>
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download as .txt</TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:text-destructive" onClick={onReset} disabled={!hasContent}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear Editor</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="h-9 gap-2 border-primary/20 hover:border-primary/50 text-primary-foreground bg-primary hover:bg-primary/90" 
              onClick={onCheckGrammar}
              disabled={isProcessing || !hasContent}
            >
              <Languages className="h-4 w-4" />
              Fix Grammar
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="h-9 gap-2" 
              onClick={onEnhanceClarity}
              disabled={isProcessing || !hasContent}
            >
              <Eye className="h-4 w-4" />
              Clarify
            </Button>

            <div className="hidden sm:flex items-center gap-2 border-l pl-2">
              <span className="text-xs font-medium text-muted-foreground mr-1">Style:</span>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 px-2 text-xs" 
                onClick={() => onImproveStyle('formal')}
                disabled={isProcessing || !hasContent}
              >
                Formal
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 px-2 text-xs" 
                onClick={() => onImproveStyle('concise')}
                disabled={isProcessing || !hasContent}
              >
                Concise
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 px-2 text-xs" 
                onClick={() => onImproveStyle('engaging')}
                disabled={isProcessing || !hasContent}
              >
                Engaging
              </Button>
            </div>
          </div>
        </TooltipProvider>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {isProcessing && (
          <div className="flex items-center gap-2 px-3 py-1 bg-accent rounded-full animate-pulse text-primary font-medium">
            <Sparkles className="h-3 w-3" />
            AI Processing...
          </div>
        )}
      </div>
    </div>
  );
}
