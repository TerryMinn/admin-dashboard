"use client";

import { useUserStore } from "../../stores/use-user-store";
import { AddUserModal } from "./add-user-modal";
import { EditUserModal } from "./edit-user-modal";
import { DeleteUserModal } from "./delete-user-modal";

export function UserModalProvider() {
  const { toEdit, toDelete, isAddOpen, setToEdit, setToDelete, setIsAddOpen } =
    useUserStore();

  return (
    <>
      <AddUserModal open={isAddOpen} onOpenChange={setIsAddOpen} />
      <EditUserModal
        user={toEdit}
        open={!!toEdit}
        onOpenChange={(open) => !open && setToEdit(null)}
      />
      <DeleteUserModal
        user={toDelete}
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
      />
    </>
  );
}
