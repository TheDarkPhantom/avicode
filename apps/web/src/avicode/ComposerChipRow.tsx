import { useGT } from "gt-react";

import { Button } from "~/components/ui/button";
import { useClientSettings } from "~/hooks/useSettings";
import { cn } from "~/lib/utils";
import {
  chipDotClass,
  shouldShowComposerChips,
  type ComposerChipVisibilityInput,
} from "./composerChips";

export function ComposerChipDot({ color }: { color: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full", chipDotClass(color))} />;
}

/**
 * Quick-send chips under the composer input. Clicking one on an empty composer sends its text
 * right away; right-clicking, or clicking with a draft typed, appends it to the draft instead.
 */
export function ComposerChipRow({
  disabled,
  promptEmpty,
  onSend,
  onInsert,
  ...visibility
}: Omit<ComposerChipVisibilityInput, "chipCount"> & {
  readonly disabled: boolean;
  readonly promptEmpty: boolean;
  readonly onSend: (text: string) => void;
  readonly onInsert: (text: string) => void;
}) {
  const gt = useGT();
  const chips = useClientSettings((settings) => settings.aviCodeChips);
  if (!shouldShowComposerChips({ ...visibility, chipCount: chips.length })) return null;
  return (
    <div
      data-chat-composer-chips="true"
      className="flex min-w-0 flex-wrap items-center gap-1.5 px-2 pb-1.5"
    >
      {chips.map((chip) => (
        <Button
          key={chip.id}
          variant="outline"
          size="xs"
          // Disabled buttons get no mouse events, so only block the click when it would send.
          disabled={promptEmpty && disabled}
          title={chip.text}
          aria-label={
            promptEmpty
              ? gt`Send ${{ label: chip.label }}`
              : gt`Add ${{ label: chip.label }} to message`
          }
          onClick={() => (promptEmpty ? onSend(chip.text) : onInsert(chip.text))}
          onContextMenu={(event) => {
            event.preventDefault();
            onInsert(chip.text);
          }}
        >
          <ComposerChipDot color={chip.color} />
          <span className="max-w-40 truncate">{chip.label}</span>
        </Button>
      ))}
    </div>
  );
}
