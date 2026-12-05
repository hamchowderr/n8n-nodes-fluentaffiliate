---
paths: ["nodes/FluentaffiliateTrigger/**", "test/**/*trigger*"]
---
# Trigger node

- Polling only. FluentAffiliate has no outgoing webhooks and no API to subscribe to events. Research §4.
- Each event is a list endpoint sorted by `id` descending. Record IDs only grow, so the cursor in `this.getWorkflowStaticData('node')` is the newest ID seen. Never emit the same record twice.
- The first run after activation sets the cursor and emits nothing. Manual test runs (`this.getMode() === 'manual'`) return the newest record so the user sees the output shape, without moving the cursor.
- No `usableAsTool` on the trigger.
