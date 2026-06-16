import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Receipt, 
  BarChart3, 
  Settings, 
  Menu, 
  X,
  Languages,
  Moon,
  Sun,
  Apple,
  LogOut
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { cn } from '../lib/utils';

const Layout: React.FC = () => {
  const { language, setLanguage, t, isRTL } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    window.location.reload();
  };

  const navigation = [
    { name: t('dashboard'), href: '/', icon: LayoutDashboard },
    { name: t('pos'), href: '/pos', icon: ShoppingCart },
    { name: t('products'), href: '/products', icon: Package },
    { name: t('customers'), href: '/customers', icon: Users },
    { name: t('expenses'), href: '/expenses', icon: Receipt },
    { name: t('reports'), href: '/reports', icon: BarChart3 },
    { name: t('settings'), href: '/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-card border-e transition-all duration-300 flex flex-col",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-4 flex items-center gap-3 border-b mb-4">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Apple className="w-6 h-6 text-primary" />
          </div>
          {isSidebarOpen && (
            <span className="font-bold text-lg truncate">Gebeya Dala</span>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) => cn(
                "flex items-center gap-3 p-3 rounded-lg transition-colors group",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-accent text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="truncate">{item.name}</span>}
              {!isSidebarOpen && (
                <div className={cn(
                  "absolute z-50 bg-popover text-popover-foreground px-2 py-1 rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap",
                  isRTL ? "right-20" : "left-20"
                )}>
                  {item.name}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t space-y-2">
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-3 p-2 w-full rounded-lg hover:bg-accent transition-colors"
          >
            <Languages className="w-5 h-5" />
            {isSidebarOpen && <span>{language === 'ar' ? 'English' : 'العربية'}</span>}
          </button>
          
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 p-2 w-full rounded-lg hover:bg-accent transition-colors"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            {isSidebarOpen && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 p-2 w-full rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span>{t('logout')}</span>}
          </button>

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="flex items-center gap-3 p-2 w-full rounded-lg hover:bg-accent transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            {isSidebarOpen && <span>{isRTL ? 'تصغير' : 'Collapse'}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-10">
          <h1 className="text-xl font-semibold">
            {navigation.find(item => item.href === window.location.pathname)?.name || ''}
          </h1>
          <div className="flex items-center gap-4">
            {/* Top right actions can go here */}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 bg-muted/30">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
