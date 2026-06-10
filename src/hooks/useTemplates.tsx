import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface TemplateRow {
  id: string;
  user_id: string | null;
  name: string;
  industry: string | null;
  contract_type: string | null;
  description: string | null;
  standard_clauses: any;
  is_default: boolean;
  created_at: string;
}

export const useTemplates = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("templates")
        .select("*")
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TemplateRow[];
    },
    enabled: !!user,
  });

  const createTemplate = useMutation({
    mutationFn: async (template: { name: string; industry: string; contract_type: string; description: string }) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("templates").insert({
        user_id: user.id,
        name: template.name,
        industry: template.industry,
        contract_type: template.contract_type,
        description: template.description,
        is_default: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast({ title: "Template created" });
    },
    onError: (err: any) => {
      toast({ title: "Failed to create template", description: err.message, variant: "destructive" });
    },
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast({ title: "Template deleted" });
    },
    onError: (err: any) => {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    },
  });

  return {
    templates: query.data || [],
    isLoading: query.isLoading,
    createTemplate,
    deleteTemplate,
  };
};
