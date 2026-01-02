import nofaLogo from '@/assets/nofa-logo.jpg';
import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-center">
          <Link to="/" className="flex items-center gap-3">
            <img 
              src={nofaLogo} 
              alt="NoFa Logo" 
              className="h-10 w-auto rounded-lg"
            />
            <div>
              <h1 className="text-xl font-bold text-foreground">NoFa</h1>
              <p className="text-xs text-muted-foreground">Master your habits</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
