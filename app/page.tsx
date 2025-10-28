import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import Hero from "@/components/hero";

import { MoveRight } from "lucide-react";
import Link from "next/link";
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-20 items-center">
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-5xl flex justify-end items-center p-3 px-5 text-sm">
            <div className="flex gap-6">
              <AuthButton />
              <ThemeSwitcher />
            </div>
          </div>
        </nav>

        <div className="flex-1 flex flex-col gap-20 max-w-5xl p-5">
          <Hero />
          <main className="flex-1 flex flex-col gap-6 px-4">
            <div className="flex gap-2">
              <h1>Go to secret page</h1>
              <MoveRight />
            </div>
            <Link href="/secret-page-1">
              <div className="shadow-md p-4 rounded-md w-[150px] h-[150px] flex justify-center items-center hover:bg-gray-100 transition-colors duration-500 ">
                <p className="font-bold text-4xl">1</p>
              </div>
            </Link>
          </main>
        </div>

        <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
          <p>Applicant Technical Assessment</p>
        </footer>
      </div>
    </main>
  );
}
