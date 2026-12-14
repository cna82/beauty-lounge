export default function SiteLoading() {
  return (
    <div className="site-container site-section" aria-busy="true" aria-label="در حال بارگذاری">
      <div className="animate-pulse">
        <div className="bg-sage-soft h-3 w-36 rounded-full" />
        <div className="bg-sage-soft/80 mt-5 h-10 w-3/4 max-w-xl rounded-2xl" />
        <div className="bg-sage-soft/60 mt-3 h-10 w-1/2 max-w-md rounded-2xl" />
        <div className="bg-sage-soft/50 mt-5 h-4 w-full max-w-2xl rounded-full" />
        <div className="bg-sage-soft/40 mt-2 h-4 w-2/3 max-w-xl rounded-full" />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="card-soft rounded-[1.4rem] p-5">
              <div className="bg-sage-soft/70 size-10 rounded-full" />
              <div className="bg-sage-soft/70 mt-4 h-5 w-2/3 rounded-full" />
              <div className="bg-sage-soft/50 mt-3 h-3 w-full rounded-full" />
              <div className="bg-sage-soft/40 mt-2 h-3 w-5/6 rounded-full" />
              <div className="bg-sage-soft/50 mt-6 h-3 w-1/3 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">در حال بارگذاری محتوای بیوتی لانژ…</span>
    </div>
  );
}
