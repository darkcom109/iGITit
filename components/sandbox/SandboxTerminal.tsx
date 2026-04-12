import { Input } from "@/components/ui/shadcn/input"
import { cn } from "@/lib/utils"

interface SandboxTerminalProps {
    sandboxStatus: "loading" | "ready" | "error"
    outputOk: boolean
    output: string
    command: string
    onCommandChange: (value: string) => void
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
}

export default function SandboxTerminal({
    sandboxStatus,
    outputOk,
    output,
    command,
    onCommandChange,
    onSubmit,
}: SandboxTerminalProps) {

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950 text-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.65)]">
          <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-4">
            <span className="size-3 rounded-full bg-red-500" />
            <span className="size-3 rounded-full bg-amber-400" />
            <span className="size-3 rounded-full bg-emerald-500" />
            <div className="ml-2 flex flex-col leading-none">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                Practice terminal
              </p>
              <p className="mt-1 font-mono text-[0.8rem] text-slate-500">~/igitit/lesson-1</p>
            </div>
          </div>

          <div className="flex min-h-90 flex-col">
            <div className="flex-1 space-y-3 p-5">
              <p className="font-mono text-xs text-slate-500">
                {sandboxStatus === "loading" && "Preparing sandbox..."}
                {sandboxStatus === "ready" && "Sandbox ready. Press Enter to run commands."}
                {sandboxStatus === "error" && "Sandbox unavailable."}
              </p>
              <p
                className={cn(
                  "whitespace-pre-wrap font-mono text-sm leading-6",
                  outputOk ? "text-emerald-200" : "text-rose-300"
                )}
              >
                {output}
              </p>
            </div>

            <form onSubmit={onSubmit} className="border-t border-slate-800 bg-slate-900/90 px-5 py-4">
              <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 shadow-inner">
                <span className="mr-3 font-mono text-sm text-emerald-300">$</span>
                <Input
                    value={command}
                    onChange={(event) => onCommandChange(event.currentTarget.value)}
                    disabled={sandboxStatus !== "ready"}
                    placeholder="Type a git command and press Enter"
                    className="h-auto border-none bg-transparent px-0 py-0 font-mono text-sm text-slate-100 shadow-none ring-0 placeholder:text-slate-500 focus-visible:border-none focus-visible:ring-0"
                    autoComplete="off"
                    spellCheck={false}
                />
              </div>
            </form>
          </div>
        </section>
    )
}
