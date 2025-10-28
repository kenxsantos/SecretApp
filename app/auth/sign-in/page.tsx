"use client"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeClosed, LockKeyhole, Mail } from "lucide-react"
import LoginProvider from "@/components/login-provider"
import Link from "next/link"

export default function SignInPage() {
    const [toggle, setToggle] = useState(false)
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    const handleToggle = () => {
        setToggle((prev) => !prev);
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();

    }
    return (
        <div className="p-1 sm:p-8 flex items-center justify-center h-screen sm:mb-0">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle>Login to your account</CardTitle>
                    <CardDescription>
                        Enter your email below to login to your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleEmailAuth}>
                        <div className="flex flex-col gap-6 mb-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <InputGroup>
                                    <InputGroupInput placeholder="example.com"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required />
                                    <InputGroupAddon>
                                        <Mail />
                                    </InputGroupAddon>
                                </InputGroup>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <InputGroup>
                                    <InputGroupInput placeholder="••••••••••"
                                        type={toggle ? "password" : "text"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required />
                                    <InputGroupAddon>
                                        <LockKeyhole />
                                    </InputGroupAddon>
                                    <InputGroupAddon align="inline-end">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="hover:bg-transparent"
                                            onClick={handleToggle}>
                                            {
                                                toggle ? <Eye size={14} /> : <EyeClosed />
                                            }
                                        </Button>
                                    </InputGroupAddon>
                                </InputGroup>
                            </div>
                        </div>
                        <Button type="submit" className="w-full h-full">
                            Login
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="grid gap-2">
                    <LoginProvider />
                    <p className="text-xs text-center mt-4">Already have an account?
                        <Link href='/register' className="text-blue-500"> Sign up </Link> </p>
                </CardFooter>
            </Card>
        </div>
    )
}
