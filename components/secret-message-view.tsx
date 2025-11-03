"use client";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Sparkles, Loader2, MessageSquare } from "lucide-react";
import { EditMessageForm } from "./edit-message-form";
import { User } from "@supabase/supabase-js";

export function SecretMessageView({ msg, user, loading }: { msg: string | null, user: User | null, loading: boolean }) {

    return (
        <Card className="border-2 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-linear-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                        <Lock className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                        <CardTitle>Secret Message</CardTitle>
                        <CardDescription className="flex gap-1.5 items-center">
                            <Sparkles className="h-3 w-3 text-yellow-500" />
                            Only visible to you and your friends
                        </CardDescription>
                    </div>
                </div>
                <CardAction>
                    <EditMessageForm msg={msg} user={user} />
                </CardAction>
            </CardHeader>
            <CardContent className="pt-4">
                {loading ? (
                    <div
                        className="flex justify-center py-6"
                    >
                        <Loader2 className="animate-spin text-purple-500 h-6 w-6" />
                    </div>
                ) : msg ? (
                    <div
                        className="relative"
                    >
                        <div className="absolute -left-1 top-0 bottom-0 w-1 bg-linear-to-b from-purple-500 via-pink-500 to-blue-500 rounded-full" />
                        <div className="bg-muted/50 rounded-lg p-6 pl-8 border border-purple-200/50 dark:border-purple-800/50">
                            <p className="leading-relaxed whitespace-pre-wrap text-foreground/90">
                                {msg}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div
                        className="relative"
                    >
                        <div className="absolute -left-1 top-0 bottom-0 w-1 bg-linear-to-b from-gray-300 to-gray-400 rounded-full" />
                        <div className="bg-muted/30 rounded-lg p-6 pl-8 border border-dashed border-gray-300 dark:border-gray-700">
                            <div className="flex items-center gap-3 text-muted-foreground italic">
                                <MessageSquare className="text-xl text-gray-400" />
                                <p>
                                    No secret message yet.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
