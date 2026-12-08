import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container mx-auto flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow mb-4">404</p>
      <h1 className="h2-section">This page has not been rebuilt yet</h1>
      <p className="mt-5 max-w-lg text-lead text-muted-foreground">
        It is still on the current site. Head back to the home page or use the menu.
      </p>
      <Link href="/" className="mt-8 inline-flex h-control items-center rounded-lg bg-primary px-[18px] text-button font-bold uppercase text-primary-foreground hover:bg-brand-hover">
        Back to home
      </Link>
    </section>
  );
}
