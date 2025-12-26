import Link from "next/link";
import { MoveLeft } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex min-h-[calc(100vh-80px)] w-full flex-col items-center justify-center bg-background px-4 py-12 text-center">
            <div className="space-y-6">
                <h1 className="text-9xl font-black text-primary/10">404</h1>
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-foreground">
                        Page not found
                    </h2>
                    <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                        Sorry, we couldn&apos;t find the page you&apos;re looking for. It might
                        have been moved or doesn&apos;t exist.
                    </p>
                </div>
                <div className="flex justify-center">
                    <Link
                        href="/"
                        className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                    >
                        <MoveLeft className="mr-2 h-4 w-4" />
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
