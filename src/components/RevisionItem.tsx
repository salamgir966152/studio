
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Check, Info, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface RevisionItemProps {
  original: string;
  suggestion: string;
  reason: string;
  onApply: () => void;
}

export function RevisionItem({ original, suggestion, reason, onApply }: RevisionItemProps) {
  return (
    <Card className="suggestion-card mb-4 border-l-4 border-l-primary overflow-hidden shadow-sm">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
            {reason}
          </Badge>
          <Button 
            size="sm" 
            variant="ghost" 
            className="h-7 px-2 text-primary hover:bg-primary/10 transition-colors"
            onClick={onApply}
          >
            <Check className="h-3.5 w-3.5 mr-1" />
            Apply
          </Button>
        </div>
        
        <div className="space-y-2">
          <div className="text-sm">
            <span className="text-muted-foreground line-through decoration-destructive/50 mr-2">{original}</span>
            <ArrowRight className="inline-block h-3 w-3 text-muted-foreground mx-1" />
            <span className="font-medium text-foreground ml-1">{suggestion}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
