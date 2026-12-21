import { PartHeader, SiteHeader, ThemeToggle } from '__KIT__';

export function App() {
  return (
    <div className="page">
      <SiteHeader heading="__TITLE__" subtitle="Replace this with what the page does.">
        <ThemeToggle />
      </SiteHeader>
      <main>
        <PartHeader part="I" title="Start here" />
        <p>Replace this page.</p>
      </main>
    </div>
  );
}
