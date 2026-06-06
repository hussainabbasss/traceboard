function WorkspaceDocumentSkeleton() {
  return (
    <div className="flex h-full flex-col gap-4 bg-base p-6">
      <div className="mx-auto w-full max-w-4xl space-y-3">
        <div className="h-6 w-2/5 animate-pulse rounded-md bg-surface" />
        <div className="h-4 w-full animate-pulse rounded-md bg-surface" />
        <div className="h-4 w-11/12 animate-pulse rounded-md bg-surface" />
        <div className="h-4 w-4/5 animate-pulse rounded-md bg-surface" />
      </div>
    </div>
  );
}

export { WorkspaceDocumentSkeleton };
