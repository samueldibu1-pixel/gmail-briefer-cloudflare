import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { X, Trash2, Reply } from "lucide-react";

interface BriefingDetailProps {
  briefingId: number;
  onClose: () => void;
  onDismiss: () => void;
}

export default function BriefingDetail({ briefingId, onClose, onDismiss }: BriefingDetailProps) {
  const { data: briefing, isLoading } = trpc.briefings.detail.useQuery({ id: briefingId });
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const dismissMutation = trpc.briefings.dismiss.useMutation({
    onSuccess: onDismiss,
  });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex items-start justify-between">
          <div className="flex-1">
            <DialogTitle className="text-2xl">{briefing?.subject || "Loading..."}</DialogTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-6 w-6 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : briefing ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="capitalize">
                {briefing.importance}
              </Badge>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                From: <strong className="dark:text-slate-300">{briefing.senderName || briefing.sender}</strong>
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-2">Summary</h3>
              <p className="text-slate-700 dark:text-slate-300">{briefing.summary}</p>
            </div>

            {briefing.keyActions && briefing.keyActions.length > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-3">Key Actions</h3>
                <ul className="space-y-2">
                  {briefing.keyActions.map((action, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-blue-600 dark:text-blue-400 flex-shrink-0">{idx + 1}.</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {briefing.body && (
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg">
                <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-2">Full Email</h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap text-sm">{briefing.body}</p>
              </div>
            )}

            {showReply && (
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border-l-4 border-slate-400 dark:border-slate-600">
                <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-3">Reply to {briefing.senderName || briefing.sender}</h3>
                <textarea
                  placeholder="Type your reply here..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:focus:ring-slate-500"
                />
                <div className="flex gap-2 mt-3 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShowReply(false);
                      setReplyText("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      console.log("Sending reply:", replyText);
                      alert("Reply saved! (Sending not yet implemented)");
                      setReplyText("");
                      setShowReply(false);
                    }}
                    disabled={!replyText.trim()}
                  >
                    Send Reply
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t dark:border-slate-700">
              {!showReply && (
                <Button
                  onClick={() => setShowReply(true)}
                  variant="outline"
                  className="gap-2"
                >
                  <Reply className="w-4 h-4" />
                  Reply
                </Button>
              )}
              <Button
                onClick={() => dismissMutation.mutate({ id: briefingId })}
                disabled={dismissMutation.isPending}
                variant="destructive"
                className="gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Dismiss
              </Button>
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
