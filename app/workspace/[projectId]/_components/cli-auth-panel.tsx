"use client";

import { useUser } from "@clerk/nextjs";
import { Copy, Eye, EyeOff } from "lucide-react";
import { useCallback, useState } from "react";

import { TerminalCommand } from "@/components/landing/terminal-command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/lib/toast-context";

function CliAuthPanel() {
  const { isLoaded, user } = useUser();
  const { showToast } = useToast();
  const [revealed, setRevealed] = useState(false);

  const token = user?.id ?? "";

  const handleCopy = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      await navigator.clipboard.writeText(token);
      showToast("Token copied to clipboard!");
    } catch {
      showToast("Unable to copy token");
    }
  }, [showToast, token]);

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-primary">
          CLI Authentication Token
        </h3>
        <p className="text-xs text-secondary">
          Use this token to authenticate your local workspace via the
          traceboard-cli.
        </p>
      </div>

      <div className="flex gap-2">
        <Input
          type={revealed ? "text" : "password"}
          value={isLoaded ? token : ""}
          readOnly
          aria-label="CLI authentication token"
          placeholder={isLoaded ? undefined : "Loading token..."}
          className="rounded-lg font-mono text-sm"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={revealed ? "Hide token" : "Reveal token"}
          className="shrink-0 text-secondary hover:text-primary"
          disabled={!isLoaded || !token}
          onClick={() => setRevealed((current) => !current)}
        >
          {revealed ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Copy token"
          className="shrink-0 text-secondary hover:text-primary"
          disabled={!isLoaded || !token}
          onClick={handleCopy}
        >
          <Copy className="h-4 w-4" />
        </Button>
      </div>

      <div className="rounded-lg border border-default bg-surface p-4">
        <p className="text-sm text-secondary">
          Install the CLI globally, then initialize your local workspace:
        </p>
        <div className="mt-3 space-y-2">
          <TerminalCommand command="npm i -g traceboard-cli" />
          <TerminalCommand command="traceboard init" />
        </div>
      </div>
    </div>
  );
}

export { CliAuthPanel };
