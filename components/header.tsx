"use client";

import { Button } from "@/components/ui/button";
import { LogOut, Trash2 } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";

interface PageHeaderProps {
    title: string;
    description?: string;
    userEmail?: string;
}

export function PageHeader({ title, description, userEmail }: PageHeaderProps) {
    const [deleting, setDeleting] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleSignOut = async () => {
        try {
            await supabase.auth.signOut();
            toast("Signed out successfully", {
                description: "You have been logged out of your account.",
                position: "top-right"
            });
            router.push("/login");
        } catch (error) {
            toast.error("Error signing out", {
                description: "Please try again.",
                position: "top-right"
            });
        }
    };

    const handleDeleteAccount = async () => {
        setDeleting(true);
        try {
            const response = await fetch("/api/auth/delete-account", {
                method: "DELETE",
            });

            if (response.ok) {
                toast("Account deleted", {
                    description: "Your account has been permanently deleted.",
                    position: "top-right"
                });
                router.push("/register");
            } else {
                throw new Error("Failed to delete account");
            }
        } catch (error) {
            toast.error("Error deleting account", {
                description: "Please try again later.",
            });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
                <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
                {description && (
                    <p className="text-muted-foreground mt-2">{description}</p>
                )}
                {userEmail && (
                    <p className="text-sm text-muted-foreground mt-1">
                        Welcome, {userEmail} !
                    </p>
                )}
            </div>
            <div className="flex gap-2">
                <Button variant="outline" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Account
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your
                                account and remove all your data from our servers.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDeleteAccount}
                                disabled={deleting}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                                {deleting ? "Deleting..." : "Delete Account"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}