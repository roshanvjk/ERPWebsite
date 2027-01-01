export function SectionPage({ title }: { title: string }) {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
        {title}
      </h1>
    </main>
  )
}
