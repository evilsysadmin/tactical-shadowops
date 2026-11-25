# Tactical ShadowOps — HUD visual target

Approved direction (2026-11-25): the conceptual HUD presented in the conversation is the reference for layout, hierarchy and visual tone. It is a composition reference, not an exact screenshot or a license to copy third-party artwork. Use project-owned Vega/Echo assets or dedicated portraits.

## Layout

- Upper left: compact selectable operative portraits; name, health bar, AP count/pips in turn mode, selected state, critical status. Keep normal information visible without hovering.
- Upper right: operation, primary/secondary objectives, turn/phase and alert. Avoid large headings and repeated telemetry.
- Center: the tactical scene is the hero. Maximize useful map area without intercepting map input or covering initial positions. Desktop/laptop default is width-first: use the full available horizontal space, preserve map aspect ratio, allow vertical scrolling and keep the mission header / ACABAR TURNO visible. An explicit optional Ajustar mapa mode fits the full board and command strip within the viewport. Never force a small centered board on a wide monitor. Smaller touch layouts retain scrolling rather than shrinking the board beyond usability.
- Bottom: a slim command strip, recognizable icons, concise hover/focus tooltips with key bindings. Keep Execute/Pause/End turn explicit and prominent.
- Secondary controls: put camera controls, mission setup and settings into compact, clearly reachable controls or progressive disclosure. Do not hide vital commands in menus.
- Contextual interaction: map hover previews valid movement, AP, cover, door/enemy/object actions where appropriate; clear feedback when unavailable.
- Touch: no hover-only commands; actionable targets and contextual previews remain accessible on mobile. Keyboard focus and accessible names are required.

## Interaction contract

Keep the playfield free of persistent reachable-destination dots or AP heatmaps. Show the actual candidate route and AP cost only for the pointed or tapped destination; clear it when no destination is being previewed. Do not perform background reachability sampling in the render loop.

Turn-based is the default on page load. Explicit visible Turnos / Tiempo real menu; Space ends the current turn or toggles realtime pause, never changes mode. Pointer commands restore focus to the tactical field. Reset preserves the selected mode.

A selected operative responds to a single valid desktop ground click. Initial realtime standby may start automatically on the first valid movement order; deliberate manual pause preserves planning. Turn mode spends AP and resolves movement without ending the turn. Touch confirmation in turn mode is explicit. Show accepted/rejected orders, route and paused/queued state; no silent failure.

## Implementation order

1. Fix and verify real movement in browser smoke tests; compact the field-first HUD.
2. Refine portrait cards (AP pips, state indicators, stable dimensions) and mission strip.
3. Reduce command strip to compact icons with accessible tooltips and a prominent phase control; consolidate operation settings.
4. Contextual map actions and responsive polish.

Validate desktop and mobile widths 360/390/430 px, actual movement, keyboard/touch, visibility and no horizontal overflow. Capture browser screenshots; visual acceptance is not implied by passing structural tests alone. No unrelated gameplay changes in visual iterations.

- Turn mode: show an explicit **ACABAR TURNO** button in the mission header, mirrored by the lower command button. Both invoke the same guarded action as Space and are disabled during resolution/enemy phase. Hide the header button in real time.
