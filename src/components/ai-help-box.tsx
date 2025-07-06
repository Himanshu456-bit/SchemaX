"use client";

import * as React from 'react';
import { Bot, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface AIHelpBoxProps {
  onQuerySubmit: (prompt: string) => void;
  isLoading: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIHelpBox({ onQuerySubmit, isLoading, isOpen, onOpenChange }: AIHelpBoxProps) {
  const [prompt, setPrompt] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onQuerySubmit(prompt);
      setPrompt('');
      onOpenChange(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <Popover open={isOpen} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full w-14 h-14 shadow-2xl animate-border-glow bg-transparent hover:bg-transparent active:bg-transparent"
          >
            <Bot className="h-7 w-7 text-foreground dark:text-[hsl(217,91%,60%)]" />
            <span className="sr-only">Open SchemAI</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 mb-2" side="top" align="start">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none flex items-center gap-2 font-headline">
                <Bot className="h-5 w-5" />
                SchemAI
              </h4>
              <p className="text-sm text-muted-foreground">
                Ask me to run a query in natural language.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., show all users"
                disabled={isLoading}
                autoFocus
                className="resize-none"
                rows={3}
              />
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-foreground text-background hover:bg-foreground/90 dark:bg-background dark:text-foreground dark:hover:bg-background/90"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send
              </Button>
            </form>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
