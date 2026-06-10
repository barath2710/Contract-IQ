import { useState } from "react";
import { FileStack, Plus, Search, Trash2, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTemplates } from "@/hooks/useTemplates";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

const Templates = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [newTemplate, setNewTemplate] = useState({ name: "", industry: "", contract_type: "", description: "" });
  const { templates, isLoading, createTemplate, deleteTemplate } = useTemplates();

  const filteredTemplates = templates.filter(
    (t) => t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (t.industry || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = () => {
    if (!newTemplate.name || !newTemplate.industry) return;
    createTemplate.mutate(newTemplate, {
      onSuccess: () => {
        setNewTemplate({ name: "", industry: "", contract_type: "", description: "" });
        setIsCreateOpen(false);
      },
    });
  };

  const getClauses = (t: any) => {
    const clauses = t.standard_clauses?.clauses;
    return Array.isArray(clauses) ? clauses : [];
  };

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="Templates" subtitle="Manage contract templates for deviation comparison" />
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search templates..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4" /> New Template</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
                <DialogDescription>Define a new contract template for clause comparison.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input placeholder="e.g., Standard NDA" value={newTemplate.name} onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Industry</Label>
                  <Select value={newTemplate.industry} onValueChange={(v) => setNewTemplate({ ...newTemplate, industry: v })}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {["General", "Technology", "Finance", "Healthcare", "HR", "Legal", "Business Services"].map(i => (
                        <SelectItem key={i} value={i}>{i}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contract Type</Label>
                  <Input placeholder="e.g., Master Service Agreement" value={newTemplate.contract_type} onChange={(e) => setNewTemplate({ ...newTemplate, contract_type: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea placeholder="Brief description..." value={newTemplate.description} onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={createTemplate.isPending}>
                  {createTemplate.isPending ? "Creating..." : "Create Template"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileStack className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex gap-1">
                      {template.industry && <Badge variant="secondary">{template.industry}</Badge>}
                      {template.is_default && <Badge variant="outline">Default</Badge>}
                    </div>
                  </div>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>{getClauses(template).length} clauses</span>
                    <span>{template.contract_type}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setPreviewTemplate(template)}>
                      <Eye className="w-4 h-4" /> Preview
                    </Button>
                    {!template.is_default && (
                      <Button variant="outline" size="sm" onClick={() => deleteTemplate.mutate(template.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <FileStack className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No templates found</h3>
            <p className="text-muted-foreground">Create a new template to get started.</p>
          </div>
        )}

        {/* Preview Dialog */}
        <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{previewTemplate?.name}</DialogTitle>
              <DialogDescription>{previewTemplate?.description}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-3 py-4">
                {getClauses(previewTemplate || {}).map((clause: any, idx: number) => (
                  <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                    <p className="font-medium text-sm">{clause.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{clause.text}</p>
                  </div>
                ))}
                {getClauses(previewTemplate || {}).length === 0 && (
                  <p className="text-muted-foreground text-center">No standard clauses defined.</p>
                )}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Templates;
