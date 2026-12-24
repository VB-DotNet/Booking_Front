export interface Customer {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  companyOrBooker: string;
  city: string;
  status: "Active" | "VIP" | "Pending";
  createdAt: string;
}

export const DUMMY_CUSTOMERS: Customer[] = [
  {
    id: "CUS-001",
    name: "Ahmed Hassan",
    phoneNumber: "+20 100 234 5678",
    email: "ahmed.hassan@example.com",
    companyOrBooker: "Nile Horizons Travel",
    city: "Cairo",
    status: "VIP",
    createdAt: "2026-11-10",
  },
  {
    id: "CUS-002",
    name: "Mona Ibrahim",
    phoneNumber: "+20 101 876 5432",
    email: "mona.ibrahim@example.com",
    companyOrBooker: "Direct Customer",
    city: "Alexandria",
    status: "Active",
    createdAt: "2026-11-18",
  },
  {
    id: "CUS-003",
    name: "Omar Khaled",
    phoneNumber: "+20 102 555 1122",
    email: "omar.khaled@example.com",
    companyOrBooker: "Red Sea Tours",
    city: "Hurghada",
    status: "Pending",
    createdAt: "2026-12-02",
  },
];
