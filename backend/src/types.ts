export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

export interface DbUser extends User {
  password_hash: string;
}

export interface Session {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  expires_at: string;
}

export type ExerciseStatus = "to_do" | "in_progress" | "done";

export interface Exercise {
  id: number;
  start_date: string | null;
  end_date: string | null;
  status: ExerciseStatus;
  device_name: string;
  parameters: string;
}
