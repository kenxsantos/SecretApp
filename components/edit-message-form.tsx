"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { SquarePen, Loader2 } from "lucide-react";
import { Spinner } from "./ui/spinner";
import { toast } from "sonner"

export function EditMessageForm({ userId }: { userId: string }) {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        const fetchData = async () => {
            if (userId) {
                const { data } = await supabase
                    .from("secret_messages")
                    .select("message")
                    .eq("user_id", userId)
                    .single();
                if (data) {
                    setMessage(data.message || "");
                }
            }

            setLoading(false);
        };
        fetchData();
    }, [supabase, userId]);

    const handleSave = async () => {
        if (!userId) return;
        setLoading(true)
        try {
            await supabase
                .from("secret_messages")
                .update({
                    message: message,
                    updated_at: new Date().toISOString(),
                })
                .eq('user_id', userId);

            toast("Success!", {
                description: "Your secret message has been saved.",
                position: "top-right"
            });

        } catch (error) {
            toast.error("Error", {
                description: "Failed to save your message. Please try again.",
                position: "top-right"
            });
            console.log("error,", error)
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" disabled={loading}>
                    {loading ? (
                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    ) : (
                        <SquarePen className="mr-2 h-4 w-4" />
                    )}
                    Edit Message
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSave}>
                    <DialogHeader>
                        <DialogTitle>Edit Secret Message</DialogTitle>
                        <DialogDescription>
                            Make changes to your secret message here. Click save when you&apos;re done.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 mt-4">
                        <InputGroup>
                            <InputGroupTextarea
                                placeholder="Type your secret message..."
                                cols={50}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                        </InputGroup>
                    </div>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <Button variant="outline" disabled={loading}>
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit" >
                            {loading ? (
                                <Spinner />
                            ) : "Save changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
