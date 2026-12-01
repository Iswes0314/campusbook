import Link from "next/link";
export default function NotFoundPage() { return <div className="container narrow-page space-y-5"><p className="eyebrow">Page not found</p><h1>This space hasn’t been built.</h1><p className="muted">Let’s get you back to the room directory.</p><Link className="button button-primary" href="/">Find a room</Link></div>; }
