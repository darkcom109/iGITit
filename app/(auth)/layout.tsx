import { SiteHeader } from "@/components/SiteHeader"

export default function AuthLayout({
    children
}: {
    children: React.ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <div className="flex w-full items-center justify-center p-6 md:p-16">
        <div className="w-full max-w-sm">
          {children}
        </div>
      </div>
    </>
  )
}
