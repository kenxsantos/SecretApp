"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/header";
import { SecretMessageView } from "@/components/secret-message-view";
import { useSupabaseUser } from "@/hooks/useSupabaseUser";
import { useSecretMessage } from "@/hooks/useSecretMessage";

export default function SecretPage2() {

    const { user, } = useSupabaseUser();
    const { secretMsg, loading } = useSecretMessage();

    return (
        <div className="container mx-auto max-w-6xl py-8 space-y-6">
            <PageHeader
                title="Secret Page 2"
                description="Create and manage your secret message"
            />
            <SecretMessageView user={user} loading={loading} msg={secretMsg} />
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