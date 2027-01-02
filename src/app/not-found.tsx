import Link from "next/link";
import { EmptyState } from "@/components/pirate/EmptyState";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16">
      <div className="w-full">
        <EmptyState
          title="This island isn't on our map."
          body="The page ye seek has drifted off the chart."
          href="/"
          cta="Back to the harbour"
        />
        <p className="mt-4 text-center">
          <Link href="/guild" className="text-teal underline">
            Return to the ship
          </Link>
        </p>
      </div>
    </main>
  );
}
