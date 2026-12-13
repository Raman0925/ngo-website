import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "~/lib/query/keys";
import type { StaffMember, StaffRole } from "~/lib/supabase/database.types";
import { addStaff, listStaff, removeStaff } from "./api";

export const staffQuery = queryOptions({
  queryKey: queryKeys.staff.all,
  queryFn: () => listStaff(),
});

export function useAddStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, role }: { email: string; role: StaffRole }) => addStaff(email, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: staffQuery.queryKey }),
  });
}

export function useChangeStaffRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ member, role }: { member: StaffMember; role: StaffRole }) =>
      addStaff(member.email, role),
    onSuccess: (_, { member, role }) =>
      queryClient.setQueryData(staffQuery.queryKey, (rows) =>
        rows?.map((s) => (s.user_id === member.user_id ? { ...s, role } : s)),
      ),
  });
}

export function useRemoveStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (member: StaffMember) => removeStaff(member.user_id),
    onSuccess: (_, member) =>
      queryClient.setQueryData(staffQuery.queryKey, (rows) =>
        rows?.filter((s) => s.user_id !== member.user_id),
      ),
  });
}
