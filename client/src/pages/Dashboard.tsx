import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight, Trash2, Search, Settings, Moon, Sun, Download, CheckSquare } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useState } from "react";
import { useLocation } from "wouter";
import BriefingDetail from "./BriefingDetail";

type ImportanceLevel = "urgent" | "important" | "normal";
type SortBy = "date" | "importance" | "sender";

const importanceColors: Record<ImportanceLevel, string> = {
  urgent: "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/50",
  important: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50",
  normal: "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600/50",
};

const importanceBgColors: Record<ImportanceLevel, string> = {
  urgent: "border-l-4 border-l-red-500 hover:bg-red-50 dark:border-l-red-600 dark:hover:bg-red-950/20",
  important: "border-l-4 border-l-amber-500 hover:bg-amber-50 dark:border-l-amber-600 dark:hover:bg-amber-950/20",
  normal: "border-l-4 border-l-slate-300 hover:bg-slate-50 dark:border-l-slate-600 dark:hover:bg-slate-900/20",
};

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [, navigate] = useLocation();
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedImportance, setSelectedImportance] = useState<ImportanceLevel | "">("");
  const [selectedSender, setSelectedSender] = useState("");
  const [selectedBriefingId, setSelectedBriefingId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const { data: stats } = trpc.briefings.stats.useQuery();
  const { data: briefings, isLoading, refetch } = trpc.briefings.listWithFilters.useQuery(
    {
      ...(selectedImportance && { importance: selectedImportance as any }),
      ...(searchKeyword && { keyword: searchKeyword }),
      ...(selectedSender && { sender: selectedSender }),
      limit: 50,
    },
    { enabled: !!user }
  );

  const dismissMutation = trpc.briefings.dismiss.useMutation({
    onSuccess: () => refetch(),
  });

  const archiveMutation = trpc.briefings.archive.useMutation({
    onSuccess: () => refetch(),
  });

  const markReadMutation = trpc.briefings.markRead.useMutation({
    onSuccess: () => refetch(),
  });

  const bulkDismissMutation = trpc.bulk.dismissMultiple.useMutation({
    onSuccess: () => {
      setSelectedIds(new Set());
      setSelectAll(false);
      refetch();
    },
  });

  const bulkArchiveMutation = trpc.bulk.archiveMultiple.useMutation({
    onSuccess: () => {
      setSelectedIds(new Set());
      setSelectAll(false);
      refetch();
    },
  });

  const bulkMarkReadMutation = trpc.bulk.markReadMultiple.useMutation({
    onSuccess: () => {
      setSelectedIds(new Set());
      setSelectAll(false);
      refetch();
    },
  });

  const fetchGmailMutation = trpc.briefings.fetchGmail.useMutation({
    onSuccess: () => {
      alert("Emails fetched from Gmail!");
      refetch();
    },
    onError: (error) => {
      alert(`Error fetching emails: ${error.message}`);
    },
  });

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedIds(new Set());
      setSelectAll(false);
    } else if (briefings) {
      setSelectedIds(new Set(briefings.map(b => b.id)));
      setSelectAll(true);
    }
  };

  const handleToggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
    setSelectAll(newSelected.size === briefings?.length);
  };

  const exportAsCSV = () => {
    if (!briefings) return;
    const selected = selectAll ? briefings : briefings.filter(b => selectedIds.has(b.id));
    const csv = [
      ['Sender', 'Subject', 'Importance', 'Summary', 'Received'].join(','),
      ...selected.map(b => [
        `"${(b.senderName || b.sender).replace(/"/g, '""')}"`,
        `"${(b.subject || '').replace(/"/g, '""')}"`,
        b.importance,
        `"${(b.summary || '').replace(/"/g, '""')}"`,
        new Date(b.receivedAt).toISOString()
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const exportAsJSON = () => {
    if (!briefings) return;
    const selected = selectAll ? briefings : briefings.filter(b => selectedIds.has(b.id));
    const json = JSON.stringify(selected, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefings-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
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
          <p className="text-slate-600 dark:text-slate-400 mb-6">Please sign in to view your email briefings.</p>
          <Button onClick={() => (window.location.href = getLoginUrl())}>Sign In</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Email Briefings</h1>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate("/settings")}>
              <Settings className="w-4 h-4 mr-2" /> Settings
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => fetchGmailMutation.mutate({ maxResults: 10 })}
              disabled={fetchGmailMutation.isPending}
            >
              {fetchGmailMutation.isPending ? "Fetching..." : "Fetch Gmail"}
            </Button>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button onClick={() => navigate("/compose")}>+ Compose</Button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="stat-card p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-t-2 border-t-slate-300 dark:border-t-slate-700">
            <div className="flex flex-col items-center justify-center h-24">
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-50 leading-none">{stats?.totalEmails || 0}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-2">Total Emails</div>
            </div>
          </Card>
          <Card className="stat-card p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/40 dark:to-red-900/40 border-t-2 border-t-red-500 dark:border-t-red-600">
            <div className="flex flex-col items-center justify-center h-24">
              <div className="text-3xl font-bold text-red-700 dark:text-red-300 leading-none">{stats?.urgentCount || 0}</div>
              <div className="text-sm text-red-600 dark:text-red-400 mt-2">Urgent</div>
            </div>
          </Card>
          <Card className="stat-card p-6 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/40 dark:to-amber-900/40 border-t-2 border-t-amber-500 dark:border-t-amber-600">
            <div className="flex flex-col items-center justify-center h-24">
              <div className="text-3xl font-bold text-amber-700 dark:text-amber-300 leading-none">{stats?.importantCount || 0}</div>
              <div className="text-sm text-amber-600 dark:text-amber-400 mt-2">Important</div>
            </div>
          </Card>
          <Card className="stat-card p-6 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 border-t-2 border-t-slate-400 dark:border-t-slate-600">
            <div className="flex flex-col items-center justify-center h-24">
              <div className="text-3xl font-bold text-slate-700 dark:text-slate-300 leading-none">{stats?.normalCount || 0}</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-2">Normal</div>
            </div>
          </Card>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Input
                placeholder="Search emails..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <select
              value={selectedImportance}
              onChange={(e) => setSelectedImportance(e.target.value as ImportanceLevel | "")}
              className="px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700 dark:text-slate-50"
            >
              <option value="">All Importance</option>
              <option value="urgent">Urgent</option>
              <option value="important">Important</option>
              <option value="normal">Normal</option>
            </select>
            <Input
              placeholder="Filter by sender..."
              value={selectedSender}
              onChange={(e) => setSelectedSender(e.target.value)}
              className="dark:bg-slate-800 dark:border-slate-700"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700 dark:text-slate-50"
            >
              <option value="date">Sort by Date</option>
              <option value="importance">Sort by Importance</option>
              <option value="sender">Sort by Sender</option>
            </select>
            {(searchKeyword || selectedImportance || selectedSender) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchKeyword("");
                  setSelectedImportance("");
                  setSelectedSender("");
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800 flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
              {selectedIds.size} email{selectedIds.size !== 1 ? 's' : ''} selected
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkMarkReadMutation.mutate({ emailIds: Array.from(selectedIds) })}
                disabled={bulkMarkReadMutation.isPending}
              >
                Mark Read
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkArchiveMutation.mutate({ emailIds: Array.from(selectedIds) })}
                disabled={bulkArchiveMutation.isPending}
              >
                Archive
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => bulkDismissMutation.mutate({ emailIds: Array.from(selectedIds) })}
                disabled={bulkDismissMutation.isPending}
              >
                Dismiss
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={exportAsCSV}
              >
                <Download className="w-4 h-4 mr-1" /> CSV
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={exportAsJSON}
              >
                <Download className="w-4 h-4 mr-1" /> JSON
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))
          ) : briefings && briefings.length > 0 ? (
            <>
              <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <button
                  onClick={handleSelectAll}
                  className="flex items-center justify-center w-5 h-5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700"
                  title="Select all"
                >
                  {selectAll && <CheckSquare className="w-4 h-4 text-blue-600" />}
                </button>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {selectAll ? 'All selected' : 'Select multiple'}
                </span>
              </div>
              {(() => {
                let sorted = [...briefings];
                if (sortBy === "importance") {
                  const importanceOrder = { urgent: 0, important: 1, normal: 2 };
                  sorted.sort((a, b) => importanceOrder[a.importance as ImportanceLevel] - importanceOrder[b.importance as ImportanceLevel]);
                } else if (sortBy === "date") {
                  sorted.sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
                } else if (sortBy === "sender") {
                  sorted.sort((a, b) => (a.senderName || a.sender).localeCompare(b.senderName || b.sender));
                }
                return sorted.map((briefing) => (
                  <Card
                    key={briefing.id}
                    className={`briefing-card p-4 transition-all duration-200 ${importanceBgColors[briefing.importance as ImportanceLevel]} ${selectedIds.has(briefing.id) ? 'ring-2 ring-blue-500' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleSelect(briefing.id);
                        }}
                        className="flex items-center justify-center w-5 h-5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 flex-shrink-0 mt-1"
                      >
                        {selectedIds.has(briefing.id) && <CheckSquare className="w-4 h-4 text-blue-600" />}
                      </button>
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => setSelectedBriefingId(briefing.id)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <Badge
                              variant="outline"
                              className={`capitalize ${importanceColors[briefing.importance as ImportanceLevel]}`}
                            >
                              {briefing.importance}
                            </Badge>
                            <span className="text-xs text-slate-500">
                              {formatDistanceToNow(new Date(briefing.receivedAt), { addSuffix: true })}
                            </span>
                          </div>
                          <h3 className="font-semibold text-slate-900 dark:text-slate-50 truncate">{briefing.subject || 'No subject'}</h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{briefing.summary || 'No summary'}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">From: {briefing.senderName || briefing.sender}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            markReadMutation.mutate({ id: briefing.id });
                          }}
                          disabled={markReadMutation.isPending}
                          className="text-slate-400 hover:text-blue-600 text-xs"
                          title="Mark as read"
                        >
                          ✓
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            archiveMutation.mutate({ id: briefing.id });
                          }}
                          disabled={archiveMutation.isPending}
                          className="text-slate-400 hover:text-amber-600 text-xs"
                          title="Archive"
                        >
                          📦
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissMutation.mutate({ id: briefing.id });
                          }}
                          disabled={dismissMutation.isPending}
                          className="text-slate-400 hover:text-red-600"
                          title="Dismiss"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <ChevronRight className="w-5 h-5 text-slate-300" />
                      </div>
                    </div>
                  </Card>
                ));
              })()}
            </>
          ) : (
            <Card className="p-12 text-center">
              <div className="text-slate-400 mb-2">📭</div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-1">No briefings</h3>
              <p className="text-slate-600 dark:text-slate-400">Check back soon or adjust your filters</p>
            </Card>
          )}
        </div>
      </div>

      {selectedBriefingId !== null && !selectedIds.has(selectedBriefingId) && (
        <BriefingDetail
          briefingId={selectedBriefingId}
          onClose={() => setSelectedBriefingId(null)}
          onDismiss={() => {
            setSelectedBriefingId(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
