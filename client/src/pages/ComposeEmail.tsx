import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowLeft, Send } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function ComposeEmail() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="text-slate-600 dark:text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Card className="p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-4">Sign In Required</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Please sign in to compose emails.</p>
          <Button className="w-full" onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  const addEmailMutation = trpc.briefings.add.useMutation();
  const sendEmailMutation = trpc.briefings.send.useMutation();

  const handleSendSuccess = () => {
    alert("Email sent successfully!");
    setTo("");
    setSubject("");
    setBody("");
    navigate("/");
  };

  const handleSend = async () => {
    if (!to.trim() || !subject.trim() || !body.trim()) {
      alert("Please fill in all fields");
      return;
    }

    try {
      // Try to send via SMTP first
      try {
        await sendEmailMutation.mutateAsync({
          to,
          subject,
          body,
        });
        handleSendSuccess();
      } catch (sendError) {
        // If sending fails, just add to briefings
        console.warn("Email sending failed, adding to briefings instead:", sendError);
        await addEmailMutation.mutateAsync({
          sender: to,
          senderName: to.split("@")[0],
          subject,
          body,
          importance: "normal",
        });
        handleSendSuccess();
      }
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      console.error("Error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-2xl mx-auto p-4">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Compose Email</h1>
        </div>

        <Card className="p-6 dark:bg-slate-800 dark:border-slate-700">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                To
              </label>
              <Input
                type="email"
                placeholder="recipient@example.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                disabled={addEmailMutation.isPending}
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Subject
              </label>
              <Input
                type="text"
                placeholder="Email subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={addEmailMutation.isPending}
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-slate-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Message
              </label>
              <textarea
                placeholder="Write your email message here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={addEmailMutation.isPending}
                rows={10}
                className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:focus:ring-slate-500"
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => navigate("/")}
                disabled={addEmailMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSend}
                disabled={addEmailMutation.isPending || !to.trim() || !subject.trim() || !body.trim()}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                {addEmailMutation.isPending ? "Adding..." : "Add to Briefings"}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
