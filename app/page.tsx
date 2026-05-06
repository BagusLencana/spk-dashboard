import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-6">
      <div className="w-full max-w-2xl space-y-6 text-center">
        <h1 className="text-4xl font-bold">Contract Monitoring Dashboard</h1>

        <p className="text-muted-foreground">
          Monitor contracts, SPK progress, and realization across departments.
        </p>

        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <Link href="/dashboard">
              <Button className="w-full">View Dashboard</Button>
            </Link>

            <Link href="/login">
              <Button variant="outline" className="w-full">
                Login (Admin / Internal Users)
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
