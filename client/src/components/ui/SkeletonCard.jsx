export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full skeleton" />
        <div className="flex-1">
          <div className="h-4 w-32 rounded skeleton mb-2" />
          <div className="h-3 w-24 rounded skeleton" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full rounded skeleton" />
        <div className="h-3 w-3/4 rounded skeleton" />
      </div>
      <div className="flex gap-2 mt-4">
        <div className="h-6 w-20 rounded-full skeleton" />
        <div className="h-6 w-16 rounded-full skeleton" />
        <div className="h-6 w-24 rounded-full skeleton" />
      </div>
    </div>
  );
}
