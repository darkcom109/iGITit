export default function SandboxHeader() {
    return (
        <section className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Sandbox
            </p>
            <h1 className="text-4xl font-semibold tracking-tight">Browser Git Sandbox</h1>
            <p className="max-w-3xl text-base leading-7 text-muted-foreground">
                This page initializes a small Git repository in the browser and lets you run a
                limited set of commands against it. Start with <code>git status</code>.
            </p>
        </section>
    )
}