"use client";

import { useMutation, usePaginatedQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, Spinner } from "@/components/ui";

function Stars({ n }: { n: number }) {
  return (
    <span className="whitespace-nowrap font-bold text-amber" aria-label={`${n} of 5`}>
      {"★".repeat(n)}<span className="text-line">{"★".repeat(5 - n)}</span>
    </span>
  );
}

export default function Reviews() {
  const { actorUserId } = useActor();
  const { results: reviews, status, loadMore } = usePaginatedQuery(
    api.admin.listReviewsPaged,
    actorUserId ? { actorUserId } : "skip",
    { initialNumItems: 30 },
  );
  const moderate = useMutation(api.admin.moderateReview);

  return (
    <>
      <PageHeader title="Reviews" subtitle="Moderate ratings across spots, drivers and servicers. Hidden reviews never show to customers." />
      {status === "LoadingFirstPage" ? (
        <div className="p-8"><Spinner /></div>
      ) : (
        <div className="p-8">
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-6 py-3 font-bold">Subject</th>
                  <th className="px-6 py-3 font-bold">Rating</th>
                  <th className="px-6 py-3 font-bold">Comment</th>
                  <th className="px-6 py-3 font-bold">Author</th>
                  <th className="px-6 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r: any) => (
                  <tr key={r._id} className={`border-b border-line/60 ${r.hidden ? "opacity-50" : ""}`}>
                    <td className="px-6 py-3">
                      <span className="font-semibold text-ink">{r.subjectName}</span>{" "}
                      <Badge tone="neutral">{r.subjectType}</Badge>
                      {r.hidden ? <Badge tone="danger">hidden</Badge> : null}
                    </td>
                    <td className="px-6 py-3"><Stars n={r.stars} /></td>
                    <td className="max-w-xs px-6 py-3 text-subtle">{r.text ?? <span className="italic">no comment</span>}</td>
                    <td className="px-6 py-3 text-subtle">{r.authorName}</td>
                    <td className="px-6 py-3 text-right">
                      {r.hidden ? (
                        <Button size="sm" variant="secondary" disabled={!actorUserId} onClick={() => moderate({ actorUserId, reviewId: r._id, hidden: false })}>
                          Restore
                        </Button>
                      ) : (
                        <Button size="sm" variant="danger" disabled={!actorUserId} onClick={() => moderate({ actorUserId, reviewId: r._id, hidden: true })}>
                          Hide
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-subtle">No reviews yet.</td></tr>
                ) : null}
              </tbody>
            </table>
            {status === "CanLoadMore" || status === "LoadingMore" ? (
              <div className="border-t border-line p-3 text-center">
                <Button size="sm" variant="secondary" disabled={status === "LoadingMore"} onClick={() => loadMore(30)}>
                  {status === "LoadingMore" ? "Loading…" : "Load more"}
                </Button>
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </>
  );
}
