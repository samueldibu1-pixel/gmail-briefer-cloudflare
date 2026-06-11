import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Save } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Settings() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [checkFrequency, setCheckFrequency] = useState("0 */15 * * * *");
  const [keywords, setKeywords] = useState("");
  const [vipSenders, setVipSenders] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: settings, isLoading } = trpc.settings.get.useQuery(undefined, {
    enabled: !!user,
  });

  const updateMutation = trpc.settings.update.useMutation({
    onSuccess: () => {
      toast.success("Settings saved successfully");
      setIsSaving(false);
    },
    onError: () => {
      toast.error("Failed to save settings");
      setIsSaving(false);
    },
  });

  useEffect(() => {
    if (settings) {
      setCheckFrequency(settings.checkFrequency);
      setKeywords(settings.keywords.join(", "));
      setVipSenders(settings.vipSenders.join(", "));
    }
  }, [settings]);

  const handleSave = () => {
    setIsSaving(true);
    updateMutation.mutate({
      checkFrequency,
      keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
      vipSenders: vipSenders.split(",").map((s) => s.trim()).filter(Boolean),
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-48 mb-8" />
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-semibold mb-4 dark:text-slate-50">Sign In Required</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Please sign in to access settings.</p>
          <Button onClick={() => (window.location.href = getLoginUrl())}>Sign In</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-8 gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Briefings
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Settings</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Configure your email briefing preferences</p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="p-6">
              <Label htmlFor="checkFrequency" className="text-base font-semibold mb-2 block dark:text-slate-50">
                Check Frequency (Cron Expression)
              </Label>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                How often to check for new emails. Default: every 15 minutes
              </p>
              <Input
                id="checkFrequency"
                value={checkFrequency}
                onChange={(e) => setCheckFrequency(e.target.value)}
                placeholder="0 */15 * * * *"
                className="font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-2">
                Format: sec min hour dom mon dow (UTC). Examples:
                <br />
                • Every 5 minutes: 0 */5 * * * *
                <br />
                • Every hour: 0 0 * * * *
                <br />
                • Daily at 9 AM: 0 0 9 * * *
              </p>
            </Card>

            <Card className="p-6">
              <Label htmlFor="keywords" className="text-base font-semibold mb-2 block dark:text-slate-50">
                Important Keywords
              </Label>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                Emails containing these keywords will be marked as important
              </p>
              <Input
                id="keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="urgent, deadline, review, approval"
              />
              <p className="text-xs text-slate-500 mt-2">
                Separate keywords with commas
              </p>
            </Card>

            <Card className="p-6">
              <Label htmlFor="vipSenders" className="text-base font-semibold mb-2 block dark:text-slate-50">
                VIP Senders
              </Label>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                Emails from these senders will be marked as important or higher
              </p>
              <Input
                id="vipSenders"
                value={vipSenders}
                onChange={(e) => setVipSenders(e.target.value)}
                placeholder="boss@company.com, ceo@company.com"
              />
              <p className="text-xs text-slate-500 mt-2">
                Separate email addresses with commas
              </p>
            </Card>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleSave}
                disabled={isSaving || updateMutation.isPending}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                Save Settings
              </Button>
              <Button
                onClick={() => navigate("/")}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
