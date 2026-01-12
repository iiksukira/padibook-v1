export interface User {
  id: number;
  role: "SuperAdmin" | "Admin" | "Viewer";
  username: string;
}
