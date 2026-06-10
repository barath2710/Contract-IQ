import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, FileText, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface SearchResult {
  id: string;
  name: string;
  type: string | null;
  risk_level: string | null;
  status: string;
}

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setIsSearching(true);
    const { data } = await supabase
      .from("contracts")
      .select("id, name, type, risk_level, status")
      .ilike("name", `%${q}%`)
      .order("created_at", { ascending: false })
      .limit(10);
    setResults(data || []);
    setIsSearching(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  const handleSelect = (id: string) => {
    setOpen(false);
    setQuery("");
    navigate(`/dashboard/contracts/${id}`);
  };

  const getRiskColor = (risk: string | null) => {
    if (risk === "high") return "text-destructive";
    if (risk === "medium") return "text-warning";
    if (risk === "low") return "text-success";
    return "text-muted-foreground";
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative hidden md:flex items-center gap-2 px-3 h-9 w-64 rounded-lg border border-input bg-background text-sm text-muted-foreground hover:bg-muted transition-colors"
      >
        <Search className="w-4 h-4" />
        <span>Search contracts...</span>
        <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
          <div className="flex items-center border-b px-3">
            <Search className="w-4 h-4 shrink-0 text-muted-foreground" />
            <Input
              placeholder="Search contracts by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border-0 focus-visible:ring-0 h-12"
              autoFocus
            />
            {query && (
              <button onClick={() => setQuery("")} className="shrink-0 p-1 hover:bg-muted rounded">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="max-h-[300px] overflow-y-auto">
            {isSearching ? (
              <div className="p-8 text-center text-sm text-muted-foreground">Searching...</div>
            ) : results.length > 0 ? (
              <div className="p-2">
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleSelect(r.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.type || "General"} • {r.status}</p>
                    </div>
                    {r.risk_level && (
                      <span className={cn("text-xs font-medium capitalize", getRiskColor(r.risk_level))}>
                        {r.risk_level}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ) : query ? (
              <div className="p-8 text-center text-sm text-muted-foreground">No contracts found</div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">Type to search your contracts</div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GlobalSearch;
