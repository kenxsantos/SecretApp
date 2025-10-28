"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/header";
import { SecretMessageView } from "@/components/secret-message-view";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

export default function SecretPage1() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoading(false);
        };
        getUser();
    }, []);



    if (loading) {
        return (
            <div className="container mx-auto max-w-6xl py-8 space-y-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-6xl py-8 space-y-6">
            <PageHeader
                title="Secret Page 1"
                description="Your private space"
                userEmail={user?.email}
            />
            <SecretMessageView userId={user!.id} />
            <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                    <p>
                        This page is protected. Only authenticated users can view this content.
                        Try visiting <Link href="secret-page-2" className="underline">Secret Page 2</Link> to add your own custom message!
                    </p>
                </AlertDescription>
            </Alert>
        </div>
    );
}