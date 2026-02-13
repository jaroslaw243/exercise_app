export interface OkResponse {
  ok: boolean;
}

export interface UserCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface EditProfilePayload {
  firstName: string;
  lastName: string;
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
