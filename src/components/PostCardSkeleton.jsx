const PostCardSkeleton = () => {
  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col animate-pulse">
      {/* Cover image placeholder */}
      <div className="w-full h-40 bg-background rounded-md mb-4" />

      {/* Category badge placeholder */}
      <div className="w-16 h-4 bg-background rounded-full mb-2" />

      {/* Title placeholder */}
      <div className="w-3/4 h-5 bg-background rounded mb-2" />

      {/* Date + author placeholder */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-20 h-3 bg-background rounded" />
        <div className="w-16 h-3 bg-background rounded" />
      </div>

      {/* Excerpt placeholder (3 lines) */}
      <div className="space-y-2 flex-1 mb-3">
        <div className="w-full h-3 bg-background rounded" />
        <div className="w-5/6 h-3 bg-background rounded" />
        <div className="w-4/6 h-3 bg-background rounded" />
      </div>

      {/* Tags placeholder */}
      <div className="flex gap-1.5 mt-auto">
        <div className="w-10 h-4 bg-background rounded" />
        <div className="w-12 h-4 bg-background rounded" />
        <div className="w-8 h-4 bg-background rounded" />
      </div>
    </div>
  );
};

export default PostCardSkeleton;
