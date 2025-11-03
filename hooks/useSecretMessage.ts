/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export function useSecretMessage() {
  const supabase = createClient();

  const [secretMsg, setSecretMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchSecretMessage = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          setError("No user found");
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("secret_message")
          .eq("id", user.id)
          .single();

        if (error) throw error;
        setSecretMsg(profile?.secret_message || null);
      } catch (err) {
        console.error("Error fetching secret message:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSecretMessage();
  }, [supabase]);

  return { secretMsg, loading, error, setSecretMsg };
}
