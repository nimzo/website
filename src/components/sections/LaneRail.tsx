/**
 * The fast lane: one orange line on the left guide, from node 00 beside the statement to the stage of "How it works",
 * whose own rail takes over there. Placement and the scroll-follow are set by Choreography (it measures both ends).
 */
export function LaneRail() {
  return (
    <div aria-hidden data-lane className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto hidden max-w-[1440px] xl:block">
      <div data-lane-box className="absolute left-[71px] w-[3px]">
        <span className="absolute inset-0 rounded-full bg-accent/20" />
        <span data-lane-fill className="absolute inset-0 origin-top scale-y-0 rounded-full bg-accent" />
        <span
          data-lane-head
          className="absolute left-1/2 top-0 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0 shadow-[0_0_0_4px_rgb(230_116_69/0.18),0_0_22px_6px_rgb(230_116_69/0.55)]"
        />
      </div>
    </div>
  );
}
