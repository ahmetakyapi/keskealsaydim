import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, LogOut, Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toggle } from '@/components/ui/toggle';
import { Separator } from '@/components/ui/separator';
import { ErrorState } from '@/components/ui/error-state';
import { PageHeader } from '@/components/ui/page-header';
import { ShimmerCard } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  useChangePassword,
  useDeleteAccount,
  useUpdateProfile,
  useUserProfile,
} from '@/hooks/useQueries';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore, type Theme } from '@/stores/themeStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getApiErrorMessage } from '@/lib/api-error';
import { cn, formatDate, formatDateTime, initialsOf } from '@/lib/utils';
import type { ChartPeriod, ExperienceLevel, UserSettings } from '@/types';

const EXPERIENCE_LEVELS: Array<{
  value: ExperienceLevel;
  label: string;
  hint: string;
}> = [
  {
    value: 'BEGINNER',
    label: 'Yeni Başlayan',
    hint: 'Temel kavramları öğreniyorum',
  },
  {
    value: 'INTERMEDIATE',
    label: 'Orta Seviye',
    hint: 'Bir süredir yatırım yapıyorum',
  },
  {
    value: 'ADVANCED',
    label: 'İleri Seviye',
    hint: 'Portföyümü aktif yönetiyorum',
  },
  { value: 'EXPERT', label: 'Uzman', hint: 'Profesyonel olarak ilgileniyorum' },
];

const CHART_PERIODS: Array<{ value: ChartPeriod; label: string }> = [
  { value: '1M', label: '1 Ay' },
  { value: '3M', label: '3 Ay' },
  { value: '6M', label: '6 Ay' },
  { value: '1Y', label: '1 Yıl' },
  { value: '5Y', label: '5 Yıl' },
];

const THEMES: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Açık', icon: Sun },
  { value: 'dark', label: 'Koyu', icon: Moon },
  { value: 'system', label: 'Sistem', icon: Monitor },
];

export default function SettingsPage() {
  useDocumentTitle('Ayarlar');

  const { data: profile, isLoading, isError, error, refetch, isFetching } = useUserProfile();
  const updateProfile = useUpdateProfile();
  const { theme, setTheme, hydrateFromProfile } = useThemeStore();
  const logout = useAuthStore((state) => state.logout);

  const [name, setName] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('BEGINNER');
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // The server is the source of truth; local edits start from it and are
  // discarded on refetch only when they have not been touched.
  useEffect(() => {
    if (!profile) return;
    setName(profile.name);
    setExperienceLevel(profile.experienceLevel);
    setSettings(profile.settings ?? null);
    hydrateFromProfile(profile.theme);
  }, [profile, hydrateFromProfile]);

  const resetForm = () => {
    if (!profile) return;
    setName(profile.name);
    setExperienceLevel(profile.experienceLevel);
    setSettings(profile.settings ?? null);
    setTheme(profile.theme as Theme);
  };

  const profileDirty = useMemo(
    () =>
      Boolean(profile) &&
      (name.trim() !== profile?.name || experienceLevel !== profile?.experienceLevel),
    [name, experienceLevel, profile]
  );

  const settingsDirty = useMemo(() => {
    if (!profile?.settings || !settings) return false;
    return (Object.keys(settings) as Array<keyof UserSettings>).some(
      (key) => settings[key] !== profile.settings?.[key]
    );
  }, [settings, profile?.settings]);

  const themeDirty = Boolean(profile) && theme !== profile?.theme;
  const anyDirty = profileDirty || settingsDirty || themeDirty;

  // Guard against navigating away mid-edit.
  useEffect(() => {
    if (!anyDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [anyDirty]);

  /**
   * One save for the whole page. Splitting it into three buttons meant saving
   * one section overwrote the unsaved edits in the others, because each
   * request sent the full profile payload.
   */
  const handleSave = async () => {
    if (!profile || !anyDirty) return;

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error('Ad en az 2 karakter olmalı');
      return;
    }

    try {
      await updateProfile.mutateAsync({
        ...(profileDirty ? { name: trimmedName, experienceLevel } : {}),
        ...(themeDirty ? { theme } : {}),
        ...(settingsDirty && settings ? { settings } : {}),
      });
      toast.success('Ayarlarınız kaydedildi');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
  };

  if (isError) {
    return (
      <Card>
        <ErrorState
          error={error}
          title="Ayarlar yüklenemedi"
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Ayarlar" />

      {isLoading || !profile ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ShimmerCard />
          <ShimmerCard />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Profile */}
          <Card id="hesap">
            <CardHeader>
              <CardTitle className="display-sm">Hesap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar size="xl">
                  {profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt="" />}
                  <AvatarFallback>{initialsOf(profile.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{profile.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <div>
                <Label htmlFor="settings-name">Ad Soyad</Label>
                <Input
                  id="settings-name"
                  value={name}
                  maxLength={100}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-experience">Yatırım Deneyimi</Label>
                <Select
                  value={experienceLevel}
                  onValueChange={(value) => setExperienceLevel(value as ExperienceLevel)}
                >
                  <SelectTrigger id="settings-experience" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-muted-foreground">
                  {EXPERIENCE_LEVELS.find((level) => level.value === experienceLevel)?.hint}
                </p>
              </div>

              <Separator />

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Üyelik Tarihi</dt>
                  <dd>{formatDate(profile.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Son Giriş</dt>
                  <dd>{profile.lastLoginAt ? formatDateTime(profile.lastLoginAt) : '—'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Appearance */}
          <Card>
            <CardHeader>
              <CardTitle className="display-sm">Görünüm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Tema</legend>
                <div role="radiogroup" aria-label="Tema seçimi" className="grid grid-cols-3 gap-2">
                  {THEMES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={theme === option.value}
                      onClick={() => setTheme(option.value)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border p-3 text-sm transition-colors',
                        theme === option.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:bg-accent'
                      )}
                    >
                      <option.icon className="h-5 w-5" aria-hidden="true" />
                      {option.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Hemen uygulanır; kaydederseniz diğer cihazlarınızda da geçerli olur.
                </p>
              </fieldset>

              <Separator />

              <SettingRow
                id="setting-compact"
                label="Kompakt Mod"
                description="Kart ve tablolarda daha az boşluk kullanılır."
                checked={settings?.compactMode ?? false}
                onChange={(value) => updateSetting('compactMode', value)}
              />

              <SettingRow
                id="setting-show-value"
                label="Portföy Tutarlarını Göster"
                description="Kapalıyken tutarlar bulanık gösterilir."
                checked={settings?.showPortfolioValue ?? true}
                onChange={(value) => updateSetting('showPortfolioValue', value)}
              />

              <div>
                <Label htmlFor="setting-chart-period">Varsayılan Grafik Aralığı</Label>
                <Select
                  value={settings?.defaultChartPeriod ?? '1M'}
                  onValueChange={(value) =>
                    updateSetting('defaultChartPeriod', value as ChartPeriod)
                  }
                >
                  <SelectTrigger id="setting-chart-period" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHART_PERIODS.map((period) => (
                      <SelectItem key={period.value} value={period.value}>
                        {period.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="display-sm">Bildirim ve Güvenlik</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <SettingRow
                id="setting-notifyPriceAlerts"
                label="Fiyat Alarmı Bildirimleri"
                description="Kurduğunuz alarm tetiklendiğinde bildirim kutunuza düşer."
                checked={settings?.notifyPriceAlerts ?? false}
                onChange={(value) => updateSetting('notifyPriceAlerts', value)}
              />

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">Şifre</p>
                  <p className="text-sm text-muted-foreground">
                    Şifrenizi değiştirdiğinizde tüm oturumlarınız sonlandırılır.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setPasswordOpen(true)}>
                  Şifre Değiştir
                </Button>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">Oturumu Kapat</p>
                  <p className="text-sm text-muted-foreground">
                    Bu cihazdaki oturumunuzu sonlandırın.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    logout();
                    window.location.replace('/');
                  }}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Çıkış Yap
                </Button>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">Hesabı Sil</p>
                  <p className="text-sm text-muted-foreground">
                    Portföyünüz, senaryolarınız ve tüm verileriniz kalıcı olarak silinir.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-danger hover:border-danger/40 hover:text-danger"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Hesabı Sil
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Appears with the first edit and stays in reach; a permanently
          disabled button in the header said nothing. */}
      {anyDirty && (
        <div
          role="status"
          className="sticky border border-border bg-card bottom-24 z-20 mx-auto flex max-w-xl animate-fade-in items-center justify-between gap-3 rounded-2xl p-3 pl-5 shadow-lg md:bottom-6"
        >
          <span className="text-sm">Değişiklikler kaydedilmedi</span>
          <span className="flex shrink-0 gap-2">
            <Button variant="ghost" onClick={resetForm}>
              Vazgeç
            </Button>
            <Button onClick={() => void handleSave()} loading={updateProfile.isPending}>
              Kaydet
            </Button>
          </span>
        </div>
      )}

      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </div>
  );
}

function SettingRow({
  id,
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {label}
        </label>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <Toggle
        id={id}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-label={label}
      />
    </div>
  );
}

function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const changePassword = useChangePassword();
  const logout = useAuthStore((state) => state.logout);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    if (newPassword.length < 8) {
      setFormError('Yeni şifre en az 8 karakter olmalı');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('Şifreler eşleşmiyor');
      return;
    }

    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success('Şifreniz güncellendi, lütfen tekrar giriş yapın');
      logout();
      window.location.replace('/login');
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Şifre Değiştir</DialogTitle>
          <DialogDescription>
            Güvenliğiniz için şifre değişikliğinden sonra tüm cihazlarda yeniden giriş yapmanız
            gerekir.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="current-password">Mevcut Şifre</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="new-password">Yeni Şifre</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-1.5"
            />
            <p className="mt-1 text-xs text-muted-foreground">En az 8 karakter.</p>
          </div>
          <div>
            <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1.5"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button type="submit" loading={changePassword.isPending}>
              Şifreyi Güncelle
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteAccountDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const deleteAccount = useDeleteAccount();
  const logout = useAuthStore((state) => state.logout);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [formError, setFormError] = useState('');

  const CONFIRM_PHRASE = 'HESABIMI SIL';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    try {
      await deleteAccount.mutateAsync({ password, confirm });
      logout();
      window.location.replace('/');
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-destructive">Hesabı Kalıcı Olarak Sil</DialogTitle>
          <DialogDescription>
            Portföyünüz, izleme listeniz, kayıtlı senaryolarınız ve paylaşım bağlantılarınız
            silinecek. Bu işlem geri alınamaz.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="delete-password">Şifreniz</Label>
            <Input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="delete-confirm">
              Onaylamak için <span className="font-medium">{CONFIRM_PHRASE}</span> yazın
            </Label>
            <Input
              id="delete-confirm"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="mt-1.5"
              autoComplete="off"
            />
          </div>

          {formError && (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button
              type="submit"
              variant="destructive"
              loading={deleteAccount.isPending}
              disabled={confirm.trim().toUpperCase() !== CONFIRM_PHRASE || password.length === 0}
            >
              {deleteAccount.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Hesabımı Sil
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
