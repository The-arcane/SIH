'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { performSearchAndAnswer } from '@/app/actions';
import { Search, Bot, FileText, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import type { SearchAndAnswerOutput } from '@/ai/flows/search-and-answer';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

export function SearchAndAnswer() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchAndAnswerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!query) return;
    setIsLoading(true);
    setResult(null);
    const searchResult = await performSearchAndAnswer(query);
    setResult(searchResult);
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ask the Knowledge Base</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Ask a question about your documents..."
              className="pl-8"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : 'Ask'}
          </Button>
        </div>

        {isLoading && <SearchResultSkeleton />}

        {result && !isLoading && (
          <div className="pt-4 space-y-4">
            <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                <Bot className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div className="space-y-2">
                    <p className="font-semibold">Answer:</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{result.answer}</p>
                </div>
            </div>
            {result.sources.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-2">Sources:</h4>
                <div className="flex flex-col gap-2">
                  {result.sources.map((source) => (
                    <Link href={source.url} key={source.id}>
                        <div className="flex items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors text-xs">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate">{source.name}</span>
                        </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SearchResultSkeleton() {
    return (
        <div className="pt-4 space-y-4">
            <div className="flex gap-4 p-4">
                 <Bot className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                 <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[80%]" />
                </div>
            </div>
             <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            </div>
        </div>
    )
}
