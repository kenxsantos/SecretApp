"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserPlus, Check, X, Users, MessageSquare, Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { PageHeader } from "@/components/header";
import { SecretMessageView } from "@/components/secret-message-view";

interface FriendRequest {
    id: string;
    sender_id: string;
    receiver_id: string;
    status: string;
    sender_email: string;
}

interface Friend {
    id: string;
    email: string;
    message: string | null;
}

export default function SecretPage3() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [friendEmail, setFriendEmail] = useState("");
    const [sending, setSending] = useState(false);
    const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);
    const supabase = createClient();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
            // Fetch user's own message
            const { data: messageData } = await supabase
                .from("secret_messages")
                .select("message")
                .eq("user_id", user.id)
                .single();

            if (messageData) {
                setMessage(messageData.message || "");
            }

            // Fetch pending friend requests and friends
            await fetchFriendRequests(user.id);
            await fetchFriends(user.id);
        }
        setLoading(false);
    };

    const fetchFriendRequests = async (userId: string) => {
        const { data, error } = await supabase
            .from("friend_requests")
            .select(`
                id,
                sender_id,
                receiver_id,
                status
            `)
            .eq("receiver_id", userId)
            .eq("status", "pending");

        if (error) {
            console.error("Error fetching friend requests:", error.message);
            return;
        }

        if (!data || data.length === 0) {
            setFriendRequests([]);
            return;
        }

        // Fetch sender emails using RPC function
        const requestsWithEmails = await Promise.all(
            data.map(async (req) => {
                // Use RPC function to get email
                const { data: emailData, error: emailError } = await supabase
                    .rpc("get_user_email_by_id", { user_id: req.sender_id });

                if (emailError) {
                    console.error("Error fetching sender email:", emailError);
                }

                return {
                    ...req,
                    sender_email: emailData || "Unknown",
                };
            })
        );

        setFriendRequests(requestsWithEmails);
    };

    const fetchFriends = async (userId: string) => {
        const { data: friendships, error } = await supabase
            .from("friendships")
            .select("*")
            .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`);

        if (error) {
            console.error("Error fetching friendships:", error);
            return;
        }

        if (!friendships || friendships.length === 0) {
            setFriends([]);
            return;
        }

        const friendsList = await Promise.all(
            friendships.map(async (friendship) => {
                const friendId =
                    friendship.user_id_1 === userId
                        ? friendship.user_id_2
                        : friendship.user_id_1;

                // Fetch friend's email using RPC function
                const { data: emailData, error: emailError } = await supabase
                    .rpc("get_user_email_by_id", { user_id: friendId });

                if (emailError) {
                    console.error("Error fetching friend email:", emailError);
                }

                // Fetch their secret message
                const { data: messageData, error: msgError } = await supabase
                    .from("secret_messages")
                    .select("message")
                    .eq("user_id", friendId)
                    .maybeSingle();

                if (msgError) {
                    console.error("Error fetching message:", msgError);
                }

                return {
                    id: friendId,
                    email: emailData || "Unknown",
                    message: messageData?.message || null,
                };
            })
        );

        setFriends(friendsList);
    };

    const sendFriendRequest = async () => {
        if (!user || !friendEmail.trim()) return;

        setSending(true);
        try {
            // Find user by email using RPC function
            const { data: receiverId, error: userError } = await supabase
                .rpc("get_user_id_by_email", { email: friendEmail.trim().toLowerCase() });

            if (userError || !receiverId) {
                toast.error("User not found", {
                    description: "No user exists with that email address.",
                    position: "top-right"
                });
                setSending(false);
                return;
            }

            if (receiverId === user.id) {
                toast.error("Invalid request", {
                    description: "You cannot send a friend request to yourself.",
                    position: "top-right"
                });
                setSending(false);
                return;
            }

            // Check if already friends
            const [id1, id2] = [user.id, receiverId].sort();
            const { data: existingFriendship } = await supabase
                .from("friendships")
                .select("*")
                .eq("user_id_1", id1)
                .eq("user_id_2", id2)
                .maybeSingle();

            if (existingFriendship) {
                toast.error("Already friends", {
                    description: "You are already friends with this user.",
                    position: "top-right"
                });
                setSending(false);
                return;
            }

            // Check for existing pending request
            const { data: existingRequest } = await supabase
                .from("friend_requests")
                .select("*")
                .eq("sender_id", user.id)
                .eq("receiver_id", receiverId)
                .eq("status", "pending")
                .maybeSingle();

            if (existingRequest) {
                toast.error("Request already sent", {
                    description: "You've already sent a request to this user.",
                    position: "top-right"
                });
                setSending(false);
                return;
            }

            // Send friend request
            const { error } = await supabase
                .from("friend_requests")
                .insert({
                    sender_id: user.id,
                    receiver_id: receiverId,
                    status: "pending",
                });

            if (error) {
                throw error;
            }

            toast.success("Friend request sent!", {
                description: `Request sent to ${friendEmail}`,
                position: "top-right"
            });
            setFriendEmail("");
        } catch (error) {
            console.error("Friend request error:", error);
            toast.error("Error", {
                description: "Failed to send friend request.",
                position: "top-right"
            });
        } finally {
            setSending(false);
        }
    };

    const handleFriendRequest = async (requestId: string, accept: boolean) => {
        try {
            if (accept) {
                // Get the request details
                const request = friendRequests.find(r => r.id === requestId);
                if (!request || !user) return;

                // Update request status
                const { error: updateError } = await supabase
                    .from("friend_requests")
                    .update({ status: "accepted" })
                    .eq("id", requestId);

                if (updateError) throw updateError;

                // Create friendship (ensure user_id_1 < user_id_2)
                const [id1, id2] = [request.sender_id, user.id].sort();
                const { error: insertError } = await supabase
                    .from("friendships")
                    .insert({
                        user_id_1: id1,
                        user_id_2: id2,
                    });

                if (insertError) throw insertError;

                toast.success("Friend request accepted!", {
                    description: `You are now friends with ${request.sender_email}`,
                    position: "top-right"
                });
            } else {
                const { error } = await supabase
                    .from("friend_requests")
                    .update({ status: "rejected" })
                    .eq("id", requestId);

                if (error) throw error;

                toast.success("Friend request declined", {
                    description: "Request declined successfully",
                    position: "top-right"
                });
            }

            // Refresh data
            if (user) {
                await fetchFriendRequests(user.id);
                await fetchFriends(user.id);
            }
        } catch (error) {
            console.error("Handle request error:", error);
            toast.error("Error", {
                description: "Failed to process friend request.",
                position: "top-right"
            });
        }
    };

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
                title="Secret Page 3"
                description="Connect with friends and share secret messages"
                userEmail={user?.email}
            />

            <Tabs defaultValue="my-message" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="my-message">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        My Message
                    </TabsTrigger>
                    <TabsTrigger value="friends">
                        <Users className="mr-2 h-4 w-4" />
                        Friends ({friends.length})
                    </TabsTrigger>
                    <TabsTrigger value="requests">
                        Friend Requests
                        {friendRequests.length > 0 && (
                            <Badge className="ml-2" variant="destructive">
                                {friendRequests.length}
                            </Badge>
                        )}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="my-message" className="space-y-4">
                    <SecretMessageView
                        userId={user!.id}
                    />
                    <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                            Your friends can view this message. Update it on <strong>Secret Page 2</strong>.
                        </AlertDescription>
                    </Alert>
                </TabsContent>

                <TabsContent value="friends" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Add Friend</CardTitle>
                            <CardDescription>
                                Enter a friend&apos;s email to send them a friend request
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex gap-2">
                                <Input
                                    type="email"
                                    placeholder="friend@example.com"
                                    value={friendEmail}
                                    onChange={(e) => setFriendEmail(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && friendEmail.trim()) {
                                            sendFriendRequest();
                                        }
                                    }}
                                    disabled={sending}
                                />
                                <Button onClick={sendFriendRequest} disabled={sending || !friendEmail.trim()}>
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    {sending ? "Sending..." : "Send Request"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {friends.length === 0 ? (
                            <Card className="col-span-2">
                                <CardContent className="pt-6">
                                    <p className="text-center text-muted-foreground">
                                        No friends yet. Send a friend request to get started!
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            friends.map((friend) => (
                                <Card key={friend.id}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">{friend.email}</CardTitle>
                                        <CardDescription>Friend</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        {friend.message ? (
                                            <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-green-500">
                                                <p className="text-sm whitespace-pre-wrap">{friend.message}</p>
                                            </div>
                                        ) : (
                                            <p className="text-sm text-muted-foreground italic">
                                                No secret message yet
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="requests" className="space-y-4">
                    {friendRequests.length === 0 ? (
                        <Card>
                            <CardContent className="pt-6">
                                <p className="text-center text-muted-foreground">
                                    No pending friend requests
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        friendRequests.map((request) => (
                            <Card key={request.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-lg">{request.sender_email}</CardTitle>
                                            <CardDescription>wants to be your friend</CardDescription>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() => handleFriendRequest(request.id, true)}
                                            >
                                                <Check className="mr-2 h-4 w-4" />
                                                Accept
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleFriendRequest(request.id, false)}
                                            >
                                                <X className="mr-2 h-4 w-4" />
                                                Decline
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        ))
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}