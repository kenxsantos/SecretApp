"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/header";
import { SecretMessageView } from "@/components/secret-message-view";
import { EditMessageForm } from "@/components/edit-message-form";

export default function SecretPage2() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoading(false)
        };
        fetchData();
    }, []);


    if (loading) {
        return (
            <div className="container mx-auto max-w-6xl py-8 space-y-6">
                <Skeleton className="h-12 w-64" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-6xl py-8 space-y-6">
            <PageHeader
                title="Secret Page 2"
                description="Create and manage your secret message"
                userEmail={user?.email}
            />

            <div className="flex justify-end">
                <EditMessageForm userId={user!.id} />
            </div>
            <SecretMessageView userId={user!.id} />
            <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                    <p>
                        Your secret message can be viewed by your friends on <strong>Secret Page 3</strong>.
                        Add friends there to share messages with each other!</p>
                </AlertDescription>
            </Alert>
        </div>
    );
}