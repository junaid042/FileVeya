import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="content-page shell">
      <header className="content-heading content-heading-copy">
        <h1>Page not found</h1>
        <p>Find a PDF or image tool in the FileVeya directory.</p>
        <div className="content-actions">
          <Button asChild><a href="/tools/">Browse PDF and image tools</a></Button>
        </div>
      </header>
    </main>
  );
}
