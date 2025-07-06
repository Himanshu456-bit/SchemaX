"use client";

import * as React from 'react';
import { Bot, Send, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface AIHelpBoxProps {
  onQuerySubmit: (prompt: string) => void;
  isLoading: boolean;
}

export function AIHelpBox({ onQuerySubmit, isLoading }: AIHelpBoxProps) {
  const [prompt, setPrompt] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onQuerySubmit(prompt);
      setPrompt('');
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 w-96 z-50 shadow-2xl animate-border-glow">
      <CardHeader className="p-4">
        <CardTitle className="flex items-center gap-2 text-base font-headline">
          <Bot className="h-5 w-5" />
          <span>AI Assistant</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., show all users"
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
