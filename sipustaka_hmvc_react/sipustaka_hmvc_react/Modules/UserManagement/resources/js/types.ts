export type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: string | null;
};

export type RoleOption = { value: string; label: string };
