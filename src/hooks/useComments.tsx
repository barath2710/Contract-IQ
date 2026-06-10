import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface CommentRow {
  id: string;
  contract_id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
}

export const useComments = (contractId: string | undefined) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!contractId) return;
    const channel = supabase
      .channel(`comments-${contractId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "contract_comments", filter: `contract_id=eq.${contractId}` }, () => {
        queryClient.invalidateQueries({ queryKey: ["comments", contractId] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [contractId, queryClient]);

  const query = useQuery({
    queryKey: ["comments", contractId],
    queryFn: async () => {
      if (!contractId) return [];
      const { data, error } = await supabase
        .from("contract_comments")
        .select("*")
        .eq("contract_id", contractId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as CommentRow[];
    },
    enabled: !!contractId && !!user,
  });

  const addComment = useMutation({
    mutationFn: async (text: string) => {
      if (!user || !contractId) throw new Error("Not ready");
      const { error } = await supabase.from("contract_comments").insert({
        contract_id: contractId,
        user_id: user.id,
        comment_text: text,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", contractId] });
    },
    onError: (err: any) => {
      toast({ title: "Failed to add comment", description: err.message, variant: "destructive" });
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contract_comments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", contractId] });
    },
  });

  return {
    comments: query.data || [],
    isLoading: query.isLoading,
    addComment,
    deleteComment,
  };
};
