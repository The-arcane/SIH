'use client'

import type { AuditLog } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { getPlaceholderImage } from "@/lib/placeholder-images";
import { ScrollArea } from "../ui/scroll-area";
import { FileClock } from "lucide-react";

export function AuditTrail({ logs }: { logs: AuditLog[] }) {

  if (!logs || logs.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-muted-foreground py-10">
                <FileClock className="h-8 w-8 mx-auto mb-2" />
                <p>No activity has been logged for this document yet.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-full max-h-[400px] pr-4">
          <div className="space-y-6">
            {logs.map((log) => {
              const image = getPlaceholderImage(log.user.avatarUrl);
              const fallback = log.user.name ? log.user.name.slice(0, 2) : '??';
              return (
                <div key={log.id} className="flex gap-4">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={image?.imageUrl} data-ai-hint={image?.imageHint} />
                    <AvatarFallback>{fallback}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1 flex-1">
                    <div className="flex items-center justify-between">
                       <p className="text-sm font-medium">
                        {log.user.name}
                        <span className="font-normal text-muted-foreground"> performed action: </span>
                        <span className="font-semibold text-primary">{log.action}</span>
                      </p>
                      <time className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </time>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
