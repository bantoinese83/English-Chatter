export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      assessments: {
        Row: {
          confidence_score: number | null;
          created_at: string | null;
          fluency_score: number | null;
          id: string;
          improvements: string[] | null;
          learning_plan: string | null;
          listening_score: number | null;
          pronunciation_score: number | null;
          recording_id: string;
          report_pdf_path: string | null;
          strengths: string[] | null;
          transcript: string | null;
        };
      };
      prompts: {
        Row: {
          display_order: number;
          id: string;
          text: string;
        };
      };
      recordings: {
        Row: {
          audio_storage_path: string;
          azure_raw_json: Json | null;
          created_at: string | null;
          id: string;
          prompt_id: string;
          registration_id: string;
        };
      };
      registrations: {
        Row: {
          child_age: number;
          child_name: string;
          city: string;
          created_at: string | null;
          email: string;
          grade: string;
          id: string;
          parent_name: string;
          phone: string;
          preferred_contact_method: string;
        };
      };
    };
  };
}
