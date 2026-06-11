import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { Mail, Lock, Settings } from "lucide-react";

export default function CredentialsSettings() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");

  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");
  const [googleRefreshToken, setGoogleRefreshToken] = useState("");

  const [saving, setSaving] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
        <div className="text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h1 className="text-2xl font-bold mb-4">Sign In Required</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Please sign in to configure your email credentials.
          </p>
          <a href={getLoginUrl()}>
            <Button className="w-full">Sign In</Button>
          </a>
        </Card>
      </div>
    );
  }

  const saveCredentialsMutation = trpc.credentials.save.useMutation();
  const credentialsQuery = trpc.credentials.get.useQuery();

  const handleSaveCredentials = async () => {
    setSaving(true);
    try {
      await saveCredentialsMutation.mutateAsync({
        smtpHost: smtpHost || undefined,
        smtpPort: smtpPort ? parseInt(smtpPort) : undefined,
        smtpUser: smtpUser || undefined,
        smtpPassword: smtpPassword || undefined,
        googleClientId: googleClientId || undefined,
        googleClientSecret: googleClientSecret || undefined,
        googleRefreshToken: googleRefreshToken || undefined,
      });
      toast.success("Credentials saved successfully!");
      setTimeout(() => setLocation("/"), 2000);
    } catch (error) {
      toast.error("Failed to save credentials");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // Load existing credentials
  if (credentialsQuery.data && !smtpHost) {
    const creds = credentialsQuery.data;
    if (creds.smtpHost) setSmtpHost(creds.smtpHost);
    if (creds.smtpPort) setSmtpPort(creds.smtpPort.toString());
    if (creds.smtpUser) setSmtpUser(creds.smtpUser);
    if (creds.smtpPassword) setSmtpPassword(creds.smtpPassword);
    if (creds.googleClientId) setGoogleClientId(creds.googleClientId);
    if (creds.googleClientSecret) setGoogleClientSecret(creds.googleClientSecret);
    if (creds.googleRefreshToken) setGoogleRefreshToken(creds.googleRefreshToken);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-8 h-8 text-slate-900 dark:text-slate-100" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              Email Configuration
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            Configure your email credentials to send and receive emails
          </p>
        </div>

        <Tabs defaultValue="smtp" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="smtp">SMTP Settings</TabsTrigger>
            <TabsTrigger value="gmail">Gmail API</TabsTrigger>
          </TabsList>

          <TabsContent value="smtp" className="space-y-6">
            <Card className="p-6 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-6">
                <Mail className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  SMTP Configuration
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="smtp-host" className="text-slate-700 dark:text-slate-300">
                    SMTP Host
                  </Label>
                  <Input
                    id="smtp-host"
                    placeholder="smtp.gmail.com"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="mt-1"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Example: smtp.gmail.com, smtp.outlook.com
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtp-port" className="text-slate-700 dark:text-slate-300">
                      SMTP Port
                    </Label>
                    <Input
                      id="smtp-port"
                      placeholder="587"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      type="number"
                      className="mt-1"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      587 (TLS) or 465 (SSL)
                    </p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="smtp-user" className="text-slate-700 dark:text-slate-300">
                    SMTP Username
                  </Label>
                  <Input
                    id="smtp-user"
                    placeholder="your-email@gmail.com"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="smtp-password" className="text-slate-700 dark:text-slate-300">
                    SMTP Password
                  </Label>
                  <Input
                    id="smtp-password"
                    placeholder="••••••••"
                    value={smtpPassword}
                    onChange={(e) => setSmtpPassword(e.target.value)}
                    type="password"
                    className="mt-1"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Use app-specific password for Gmail
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="gmail" className="space-y-6">
            <Card className="p-6 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 mb-6">
                <Lock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Gmail API Configuration
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="google-client-id" className="text-slate-700 dark:text-slate-300">
                    Google Client ID
                  </Label>
                  <Input
                    id="google-client-id"
                    placeholder="xxxx.apps.googleusercontent.com"
                    value={googleClientId}
                    onChange={(e) => setGoogleClientId(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="google-client-secret" className="text-slate-700 dark:text-slate-300">
                    Google Client Secret
                  </Label>
                  <Input
                    id="google-client-secret"
                    placeholder="••••••••"
                    value={googleClientSecret}
                    onChange={(e) => setGoogleClientSecret(e.target.value)}
                    type="password"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="google-refresh-token" className="text-slate-700 dark:text-slate-300">
                    Google Refresh Token
                  </Label>
                  <Input
                    id="google-refresh-token"
                    placeholder="••••••••"
                    value={googleRefreshToken}
                    onChange={(e) => setGoogleRefreshToken(e.target.value)}
                    type="password"
                    className="mt-1"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Get this from Google Cloud Console OAuth2 setup
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex gap-4 mt-8">
          <Button
            onClick={handleSaveCredentials}
            disabled={saving}
            className="flex-1"
          >
            {saving ? "Saving..." : "Save Credentials"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            className="flex-1"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
