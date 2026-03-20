/**
 * Breadcrumbs: src > app > components > ui > aspect ratio
 * Purpose: Render the aspect ratio UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
"use client";

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

function AspectRatio({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}

export { AspectRatio };
