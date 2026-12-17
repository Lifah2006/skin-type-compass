import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { cleanSearch } from "./format";

export type CareInfo = Tables<"care_infos">;
export type SkinType = Tables<"skin_types"> & { care_infos: CareInfo[] };
export type Consultation = Tables<"consultations">;
export type UserOverview = Tables<"user_overview">;
export type ConsultationRecord = Tables<"consultation_records">;
export type Me = { id: string; email: string; name: string; isAdmin: boolean };

export const NO_CONSULTATION = "belum";

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export const meQuery = (id: string, email: string) =>
  queryOptions({
    queryKey: ["me", id],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<Me> => {
      const [profile, role] = await Promise.all([
        supabase.from("profiles").select("name").eq("id", id).maybeSingle(),
        supabase.rpc("has_role", { _user_id: id, _role: "admin" }),
      ]);
      fail(profile.error);
      fail(role.error);
      return {
        id,
        email,
        name: profile.data?.name || email.split("@")[0] || "Pengguna",
        isAdmin: role.data === true,
      };
    },
  });

export const skinTypesQuery = queryOptions({
  queryKey: ["skin-types"],
  queryFn: async (): Promise<SkinType[]> => {
    const { data, error } = await supabase
      .from("skin_types")
      .select("*, care_infos(*)")
      .order("created_at")
      .order("id")
      .order("created_at", { referencedTable: "care_infos" });
    fail(error);
    return data ?? [];
  },
});

export const myConsultationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["consultations", "mine", userId],
    queryFn: async (): Promise<Consultation[]> => {
      const { data, error } = await supabase
        .from("consultations")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id");
      fail(error);
      return data ?? [];
    },
  });

export const adminStatsQuery = queryOptions({
  queryKey: ["admin", "stats"],
  queryFn: async () => {
    const [users, consultations, distribution, recent] = await Promise.all([
      supabase.from("user_overview").select("id", { count: "exact", head: true }),
      supabase.from("consultations").select("id", { count: "exact", head: true }),
      supabase.rpc("skin_type_distribution"),
      supabase
        .from("consultation_records")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(5),
    ]);
    fail(users.error);
    fail(consultations.error);
    fail(distribution.error);
    fail(recent.error);
    return {
      totalUsers: users.count ?? 0,
      totalConsultations: consultations.count ?? 0,
      distribution: (distribution.data ?? []).map((d) => ({
        name: d.skin_type_name,
        count: Number(d.user_count),
      })),
      recent: recent.data ?? [],
    };
  },
});

export const usersQuery = (q: string, jenis: string) =>
  queryOptions({
    queryKey: ["admin", "users", q, jenis],
    queryFn: async (): Promise<UserOverview[]> => {
      let query = supabase.from("user_overview").select("*");
      const text = cleanSearch(q);
      if (text) query = query.or(`name.ilike.%${text}%,email.ilike.%${text}%`);
      if (jenis === NO_CONSULTATION) query = query.is("skin_type_name", null);
      else if (jenis) query = query.eq("skin_type_name", jenis);
      const { data, error } = await query.order("created_at", { ascending: false }).order("id");
      fail(error);
      return data ?? [];
    },
  });

export const recordsQuery = (q: string, jenis: string) =>
  queryOptions({
    queryKey: ["admin", "records", q, jenis],
    queryFn: async (): Promise<ConsultationRecord[]> => {
      let query = supabase.from("consultation_records").select("*");
      const text = cleanSearch(q);
      if (text) query = query.or(`user_name.ilike.%${text}%,user_email.ilike.%${text}%`);
      if (jenis) query = query.eq("skin_type_name", jenis);
      const { data, error } = await query.order("created_at", { ascending: false }).order("id");
      fail(error);
      return data ?? [];
    },
  });

export const userHistoryQuery = (userId: string) =>
  queryOptions({
    queryKey: ["admin", "history", userId],
    queryFn: async (): Promise<ConsultationRecord[]> => {
      const { data, error } = await supabase
        .from("consultation_records")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .order("id");
      fail(error);
      return data ?? [];
    },
  });
