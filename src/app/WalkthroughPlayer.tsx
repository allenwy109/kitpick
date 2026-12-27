"use client";

import { Play } from "lucide-react";
import { useState } from "react";

export default function WalkthroughPlayer({
  title,
  embedUrl,
}: {
  title: string;
  embedUrl: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="mx-auto aspect-[9/16] w-full max-w-[288px] overflow-hidden rounded-xl bg-zinc-900">
      {playing ? (
        <iframe
          className="h-full w-full"
          src={embedUrl + "?autoplay=1&rel=0"}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          className="group relative h-full w-full border-0 p-0 focus-visible:outline-offset-[-4px] focus-visible:outline-amber-500"
          aria-label="Play the 33 second KitPick bundle walkthrough on YouTube"
          onClick={() => setPlaying(true)}
        >
          <img
            src="/yt-walkthrough-poster.webp"
            width={540}
            height={960}
            loading="lazy"
            alt=""
          />
          <span className="absolute bottom-[7%] flex items-center gap-2 rounded-full bg-white px-5 py-3 text-zinc-900 group-hover:bg-amber-100">
            <Play aria-hidden="true" fill="currentColor" />
            Play video · 0:33
          </span>
        </button>
      )}
    </div>
  );
}
