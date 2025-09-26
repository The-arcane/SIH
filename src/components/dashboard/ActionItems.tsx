import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import type { Document } from "@/lib/types"

export function ActionItems({ documents }: { documents: Document[]}) {
    const items = documents
        .flatMap(d => d.actionable_items?.map(item => ({ docName: d.name, item })))
        .slice(0, 5);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Action Items</CardTitle>
                <CardDescription>Tasks identified by AI from recent documents.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {items.length > 0 ? items.map((action, index) => (
                        <div key={index}>
                            <div className="flex items-start gap-3">
                                <Checkbox id={`action-${index}`} className="mt-1" />
                                <div className="grid gap-0.5">
                                    <label htmlFor={`action-${index}`} className="font-medium text-sm leading-none">{action.item}</label>
                                    <p className="text-xs text-muted-foreground">From: {action.docName}</p>
                                </div>
                            </div>
                            {index < items.length - 1 && <Separator className="mt-4" />}
                        </div>
                    )) : <p className="text-sm text-muted-foreground">No action items found in recent documents.</p>}
                </div>
            </CardContent>
        </Card>
    )
}
