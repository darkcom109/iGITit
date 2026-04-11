import { 
    Card, 
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/shadcn/card"


interface SandboxStateSectionProps {
    sandboxStatus: string
}

export default function SandboxStateSection({ sandboxStatus }: SandboxStateSectionProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Sandbox State</CardTitle>
                <CardDescription>The repo is created in browser storage using LightningFS.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
                    <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                        Status
                    </p>
                    <p className="mt-2 text-base">
                        {sandboxStatus === "loading" && "Preparing sandbox..."}
                        {sandboxStatus === "ready" && "Sandbox ready"}
                        {sandboxStatus === "error" && "Sandbox failed"}
                    </p>
                </div>
        
                <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
                    <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
                        Try these
                    </p>

                    <div className="mt-3 space-y-2 font-mono text-sm text-foreground">
                        <p>git status</p>
                        <p>git add README.md</p>
                        <p>git checkout -b feature/navbar</p>
                        <p>git commit -m &quot;update readme&quot;</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}