"use client";

import { useEffect, useState } from "react";
import { useMotionPaused } from "@/lib/motion";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * "How a wolf becomes a dog": in place of the timeline, an animated scene of Ice Age people
 * around a campfire with a wolf watching from a rock (public/history/wolf-and-humans.gif). Its
 * edges are masked so it fades into the page. The 2.6 MB GIF only loads once the step is first
 * reached (`show`); with motion paused or reduced, a still of its first frame stands in.
 */
export default function CampfireScene({ show }: { show: boolean }) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (show) setSeen(true);
  }, [show]);
  const still = useMotionPaused();
  return (
    <figure className="campfire">
      {seen && (
        <img
          className="campfire-img"
          src={`${BASE}/history/wolf-and-humans.${still ? "jpg" : "gif"}`}
          width={640}
          height={360}
          alt="Night in the Ice Age: four people in furs sit around a campfire among pine trees while a grey wolf stands on a rock nearby, watching them."
        />
      )}
    </figure>
  );
}
