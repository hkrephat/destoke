import { UserRole } from "@/types/destoke";

const ROLE_STYLES: Record<UserRole, string> = {
    DEV: "bg-[#10B981]/10 text-[#10B981] border-[#10B981]/25",
    DESIGNER: "bg-[#EC4899]/10 text-[#EC4899] border-[#EC4899]/25",
    CLIENT: "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/25",
};

export function RoleBadge({ role }: { role: UserRole }) {
    return (
        <span
            className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider rounded border leading-none ${ROLE_STYLES[role]}`}
        >
            {role}
        </span>
    );
}