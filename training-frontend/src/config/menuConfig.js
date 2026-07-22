import {
    Users, UserPlus, CheckSquare, Briefcase,
    Calendar, CheckCircle, FileText, Shield,
    LogOut, ShieldCheck
} from 'lucide-react';

export const menuConfig = {
    "Department Head": [
        { name: "Nominators", path: "/dept/nominators", icon: Users },
        { name: "Internal Trainers", path: "/dept/trainers", icon: UserPlus },
        { name: "Approvals", path: "/dept/approvals", icon: CheckSquare },
        { name: "Employees", path: "/dept/employees", icon: Briefcase },
    ],
    "Nominator": [
        { name: "My Nominations", path: "/nominator/nominations", icon: FileText },
        { name: "Nominate Employees", path: "/nominator/nominate", icon: UserPlus },
        { name: "Correction Window", path: "/nominator/corrections", icon: Shield },
    ],
    "Trainer": [
        { name: "Schedules", path: "/trainer/schedules", icon: Calendar },
        { name: "Mark Attendance", path: "/trainer/attendance", icon: CheckCircle },
    ],
    "Safety": [
        { name: "PIC Marks", path: "/safety/marks", icon: FileText },
    ],
    "Security": [
        { name: "Issue Cards", path: "/security/issue", icon: Shield },
        { name: "Correction Window", path: "/security/corrections", icon: CheckSquare },
    ],
    "Internal Trainer": [
        { name: "Renewals", path: "/internal/renewals", icon: Calendar },
    ],
};