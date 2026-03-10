import { z } from "zod";

export const registrationSchema = z.object({
  parent_name: z.string().min(1, "Parent name is required"),
  child_name: z.string().min(1, "Child name is required"),
  child_age: z.coerce.number().min(5).max(8, "Age must be between 5 and 8"),
  grade: z.string().min(1, "Grade is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(1, "Phone is required"),
  city: z.string().min(1, "City is required"),
  preferred_contact_method: z.enum(["email", "phone", "both"]),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
