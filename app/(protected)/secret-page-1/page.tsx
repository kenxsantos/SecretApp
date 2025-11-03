"use client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/header";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useSecretMessage } from "@/hooks/useSecretMessage";

export default function SecretPage1() {

    const { secretMsg, loading, error } = useSecretMessage();


    if (loading) {
        return (
            <div className="container mx-auto max-w-6xl py-8 space-y-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (error) return <p>Error loading message</p>;

    return (
        <div className="container mx-auto max-w-6xl py-8 space-y-6">
            <PageHeader
                title="Secret Page 1"
                description="Your private space"
            />
            <div>
                <h1 className="font-bold">Secret Message</h1>
                {
                    secretMsg || (
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                <p>
                                    You haven&apos;t set one yet.
                                    Try visiting <Link href="secret-page-2" className="underline">Secret Page 2</Link> to add your own custom message!
                                </p>
                            </AlertDescription>
                        </Alert>
                    )
                }
            </div>

        </div>
    );
}