import { supabase } from "@/integrations/supabase/client";

export interface Student {
  id: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  registration_date: string;
  course_name: string;
  progress: number;
  is_banned: boolean;
}

export interface LoginCredentials {
  phone_number: string;
  password: string;
}

export interface RegisterCredentials {
  full_name: string;
  phone_number: string;
  email?: string;
  password: string;
}

// Simple hash function for password (for demo purposes)
const hashPassword = (password: string): string => {
  return btoa(password);
};

const verifyPassword = (password: string, hash: string): boolean => {
  return btoa(password) === hash;
};

export const registerStudent = async (credentials: RegisterCredentials): Promise<{ student: Student | null; error: string | null }> => {
  try {
    // Check if phone number already exists
    const { data: existing } = await supabase
      .from("students")
      .select("id")
      .eq("phone_number", credentials.phone_number)
      .maybeSingle();

    if (existing) {
      return { student: null, error: "Phone number already registered. Please login instead." };
    }

    // Create new student
    const { data, error } = await supabase
      .from("students")
      .insert({
        full_name: credentials.full_name,
        phone_number: credentials.phone_number,
        email: credentials.email || null,
        password_hash: hashPassword(credentials.password),
      })
      .select()
      .single();

    if (error) {
      return { student: null, error: error.message };
    }

    return { student: data as Student, error: null };
  } catch (err) {
    return { student: null, error: "An unexpected error occurred" };
  }
};

export const loginStudent = async (credentials: LoginCredentials): Promise<{ student: Student | null; error: string | null }> => {
  try {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("phone_number", credentials.phone_number)
      .maybeSingle();

    if (error || !data) {
      return { student: null, error: "Invalid phone number or password" };
    }

    if (!verifyPassword(credentials.password, data.password_hash)) {
      return { student: null, error: "Invalid phone number or password" };
    }

    if (data.is_banned) {
      return { student: null, error: "Your account has been banned. Contact support." };
    }

    return { student: data as Student, error: null };
  } catch (err) {
    return { student: null, error: "An unexpected error occurred" };
  }
};

export const loginAdmin = async (email: string, password: string): Promise<{ success: boolean; error: string | null }> => {
  try {
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error || !data) {
      return { success: false, error: "Invalid credentials" };
    }

    if (data.password_hash !== password) {
      return { success: false, error: "Invalid credentials" };
    }

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: "An unexpected error occurred" };
  }
};

export const saveStudentSession = (student: Student) => {
  localStorage.setItem("regix_student", JSON.stringify(student));
};

export const getStudentSession = (): Student | null => {
  const data = localStorage.getItem("regix_student");
  return data ? JSON.parse(data) : null;
};

export const clearStudentSession = () => {
  localStorage.removeItem("regix_student");
};

export const saveAdminSession = () => {
  localStorage.setItem("regix_admin", "true");
};

export const getAdminSession = (): boolean => {
  return localStorage.getItem("regix_admin") === "true";
};

export const clearAdminSession = () => {
  localStorage.removeItem("regix_admin");
};