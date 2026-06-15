export interface ExpenseWithDetails {
  id: string;
  task: string;
  amount: number;
  date: string;
  createdAt: string;
  category: {
    id: string;
    name: string;
  };
  addedBy: {
    id: string;
    name: string;
    email: string;
  };
}
