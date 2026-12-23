import { useState } from 'react';
import { BrandMark } from '../components/BrandMark';
import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

// Admin login page at /cw-admin, not linked from public navigation.
// Authorization is enforced server-side: login returns a JWT and every
// admin API route requires it via the authenticate + adminOnly middleware.
export function Auth() {
  const navigate = useNavigate();
  const { login } = useApp();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submits credentials and redirects to the dashboard on success
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result) {
      navigate('/admin');
    } else {
      setError('Invalid credentials or insufficient permissions');
    }
  };

  return (
    <div className="bg-background grid place-items-center px-4 py-16 md:py-24">
      <div className="bg-card border border-border rounded-lg p-8 md:p-10 max-w-[420px] w-full">
        <BrandMark className="h-12 w-auto text-foreground" />
        <h1 className="mt-5 text-[30px] leading-tight tracking-[-0.03em] font-bold">Admin Login</h1>
        <p className="mt-1 mb-7 text-muted-foreground">Manage incident reports</p>

        {error && (
          <div className="bg-status-none-bg text-status-none font-medium rounded-md px-4 py-3 mb-5 text-sm" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="admin-email" className="mb-2 block">Email</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="admin-password" className="mb-2 block">Password</Label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full !mt-7">
            {isSubmitting ? 'Please wait…' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  );
}
