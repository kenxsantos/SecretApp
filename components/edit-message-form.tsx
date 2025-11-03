"use client";

import { createClient } from "@/lib/supabase/client";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { Spinner } from "./ui/spinner";
import { User } from "@supabase/supabase-js";
import { useState } from "react";
import { SquarePen } from "lucide-react";
import { toast } from "sonner";

export function EditMessageForm({ msg, user }: { msg: string | null, user: User | null }) {
    const [editSecretMsg, setEditSecretMsg] = useState(msg || "");
    const [loading, setLoading] = useState(false);
    const supabase = createClient();

    const handleSubmit = async () => {
        setLoading(true);

        try {
            const userId = user!.id;
            const { error } = await supabase
                .from("profiles")
                .update({ secret_message: editSecretMsg })
                .eq("id", userId);
            if (error) {
                throw error;
            }

        } catch (error) {
            console.error("Error updating secret message:", error);
            toast.error("Error updating secret message", {
                position: "top-right"
            })
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>

                {loading ? (
                    <Spinner />
                ) : (
                    <SquarePen size={18} className="cursor-pointer" />
                )}

            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Edit Secret Message</DialogTitle>
                        <DialogDescription>
                            Make changes to your secret message here. Click save when you&apos;re done.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 mt-4">
                        <InputGroup>
                            <InputGroupTextarea
                                name="message"
                                placeholder="Type your secret message..."
                                cols={50}
                                value={editSecretMsg}
                                onChange={(e) => setEditSecretMsg(e.target.value)}
                            />
                        </InputGroup>
                    </div>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <Button variant="outline" disabled={loading}>
                                Cancel
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Saving..." : "Save Secret Message"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
