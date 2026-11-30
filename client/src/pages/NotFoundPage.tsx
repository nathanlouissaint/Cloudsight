import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main style={{ padding: "4rem 2rem", textAlign: "center" }}>
      <h1>Page not found</h1>
      <p>We couldn't find the page you're looking for.</p>
      <Link to="/">Return to CloudSight</Link>
    </main>
  );
}
