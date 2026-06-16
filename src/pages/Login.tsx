import React, { useState } from 'react';
import { db } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { Apple, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { t, isRTL } = useLanguage();
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const settings = await db.settings.toCollection().first();
    
    // Default password is 'admin' if not set
    const adminPass = settings?.adminPassword || 'admin';
    
    if (password === adminPass) {
      localStorage.setItem('isAuthenticated', 'true');
      onLogin();
    } else {
      toast.error(t('invalid_password'));
    }
  };

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4" dir={isRTL ? 'rtl' : 'ltr'}>
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="text-center pb-8 pt-10">
          <div className="mx-auto bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mb-6">
            <Apple className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-black text-primary">Gebeya Dala</CardTitle>
          <CardDescription className="text-lg mt-2">{t('welcome_back')}</CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-10">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                <Lock className="w-4 h-4" />
                {t('admin_password')}
              </label>
              <Input
                type="password"
                className="text-lg py-6 bg-muted/50 border-none focus-visible:ring-primary"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
            <Button type="submit" className="w-full py-7 text-lg font-bold gap-3 shadow-lg shadow-primary/20">
              {t('login')}
              {isRTL ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            </Button>
            <p className="text-center text-sm text-muted-foreground mt-4">
              {t('default_pass_hint')}
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
