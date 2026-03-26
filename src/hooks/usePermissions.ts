import { useAuth } from "@/contexts/AuthContext";

export function usePermissions() {
  const { role } = useAuth();

  const canCreate = role === "admin" || role === "comando_provincial" || role === "chefe_esquadra";
  const canEdit = role === "admin" || role === "comando_provincial" || role === "chefe_esquadra";
  const canDelete = role === "admin";
  const isReadOnly = role === "operador";
  const isAdmin = role === "admin";

  return { canCreate, canEdit, canDelete, isReadOnly, isAdmin, role };
}
