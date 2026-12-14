# Render-only walking settle

Distance remains authoritative: the simulation increments stride by actual
travel, and directional walk uses the existing four-phase half-tile cycle.
There is no speed, noise, movement, collision or animation-asset change.

An operative with an exhausted/cancelled route or explicit wait clears the
140 ms walking hold. If there was actual positive stride in the current
sample, render that final moving pose once, then idle on the next sample
without displacement. Retain the hold while travel remains pending to
bridge simulation ticks. Guards keep the existing hold policy. A decreasing
or invalid distance counter clears a stale hold rather than triggering
walking. Aim and legacy stance scaling remain independent.

This addresses a frozen end-of-route walking pose, not all foot sliding.
A pending route blocked by a door can still retain the bounded hold.
Changing the half-tile cycle distance or individual frame order requires
visual calibration of the actual atlas and game camera.
