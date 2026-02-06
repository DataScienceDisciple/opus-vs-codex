export function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dashboard-text">
            Content Engine Dashboard
          </h1>
          <p className="text-sm text-dashboard-muted">
            Track ideas from discovery to publication in real time.
          </p>
        </div>
      </div>
    </header>
  );
}
