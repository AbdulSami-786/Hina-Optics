import { useTitle } from '../lib/useTitle';
import Button from '../components/ui/Button';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <div className="container-x grid min-h-[60vh] place-content-center justify-items-center gap-4 py-20 text-center">
      <p className="heading-display text-8xl text-gold-strong">404</p>
      <h1 className="heading-display text-4xl">We can’t find that page</h1>
      <p className="max-w-md text-muted">The page may have moved, or the frame is no longer available.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3"><Button to="/" variant="primary">Go home</Button><Button to="/glasses" variant="outline">Shop glasses</Button></div>
    </div>
  );
}
