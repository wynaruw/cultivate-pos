import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Settings as SettingsType } from '../db/db';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Settings as SettingsIcon, 
  Store, 
  Phone, 
  MapPin, 
  Percent, 
  Database,
  Download,
  Upload,
  AlertCircle,
  Lock,
  Globe,
  Palette
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useTheme } from '../contexts/ThemeContext';

const Settings: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  
  const settings = useLiveQuery(() => db.settings.toCollection().first());
  const [formData, setFormData] = useState<Partial<SettingsType>>({});

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      if (settings?.id) {
        await db.settings.update(settings.id, formData);
        toast.success(t('save_success'));
      }
    } catch (error) {
      toast.error(t('error_saving'));
    }
  };

  const handleExport = async () => {
    try {
      const tables = ['products', 'customers', 'sales', 'expenses', 'settings'];
      const data: any = {};
      
      for (const table of tables) {
        data[table] = await (db as any)[table].toArray();
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
      link.click();
      toast.success(t('export_success'));
    } catch (error) {
      toast.error(t('export_failed'));
    }
  };

  function format(date: Date, fmt: string) {
    const d = date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        await db.transaction('rw', [db.products, db.customers, db.sales, db.expenses, db.settings], async () => {
          for (const table in data) {
            await (db as any)[table].clear();
            await (db as any)[table].bulkAdd(data[table]);
          }
        });
        
        toast.success(t('import_success'));
        window.location.reload();
      } catch (error) {
        toast.error(t('import_failed'));
      }
    };
    reader.readAsText(file);
  };

  if (!settings) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <SettingsIcon className="w-8 h-8 text-primary" />
        <h2 className="text-3xl font-bold">{t('settings')}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Store Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Store className="w-5 h-5" />
              {t('store_information')}
            </CardTitle>
            <CardDescription>{t('manage_store_details')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('store_name_ar')}</label>
              <Input 
                value={formData.storeName || ''} 
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('store_name_en')}</label>
              <Input 
                value={formData.storeNameEn || ''} 
                onChange={(e) => setFormData({ ...formData, storeNameEn: e.target.value })} 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('phone')}</label>
                <Input 
                  value={formData.phone || ''} 
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('tax_rate')} (%)</label>
                <Input 
                  type="number" 
                  value={formData.taxRate || 0} 
                  onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) })} 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('address')}</label>
              <Input 
                value={formData.address || ''} 
                onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
              />
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Globe className="w-5 h-5" />
                {t('preferences')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{t('language')}</p>
                  <p className="text-sm text-muted-foreground">{t('choose_ui_language')}</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant={language === 'ar' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setLanguage('ar')}
                  >العربية</Button>
                  <Button 
                    variant={language === 'en' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setLanguage('en')}
                  >English</Button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-6">
                <div>
                  <p className="font-medium">{t('theme')}</p>
                  <p className="text-sm text-muted-foreground">{t('choose_ui_theme')}</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant={theme === 'light' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setTheme('light')}
                  >Light</Button>
                  <Button 
                    variant={theme === 'dark' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setTheme('dark')}
                  >Dark</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="w-5 h-5" />
                {t('data_management')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2">
                <Button variant="outline" className="w-full justify-start gap-3" onClick={handleExport}>
                  <Download className="w-4 h-4 text-primary" />
                  {t('export_backup')}
                </Button>
                <div className="relative">
                  <input 
                    type="file" 
                    id="import-db" 
                    className="hidden" 
                    accept=".json" 
                    onChange={handleImport} 
                  />
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-3" 
                    onClick={() => document.getElementById('import-db')?.click()}
                  >
                    <Upload className="w-4 h-4 text-orange-500" />
                    {t('import_backup')}
                  </Button>
                </div>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg flex gap-3 text-orange-800 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{t('backup_warning')}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Receipt Header/Footer */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Palette className="w-5 h-5" />
              {t('receipt_settings')}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('receipt_header')}</label>
              <Input 
                value={formData.receiptHeader || ''} 
                onChange={(e) => setFormData({ ...formData, receiptHeader: e.target.value })} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('receipt_footer')}</label>
              <Input 
                value={formData.receiptFooter || ''} 
                onChange={(e) => setFormData({ ...formData, receiptFooter: e.target.value })} 
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} size="lg" className="px-12 gap-2">
          <Store className="w-5 h-5" />
          {t('save_settings')}
        </Button>
      </div>
    </div>
  );
};

export default Settings;
