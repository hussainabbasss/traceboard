"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface EditorDialogContentProps extends DialogPrimitive.Popup.Props {
  showCloseButton?: boolean;
}

function EditorDialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: EditorDialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay className="bg-black/60 backdrop-blur-sm" />
      <DialogPrimitive.Popup
        data-slot="editor-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 rounded-xl bg-popover p-6 text-sm ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-md data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogClose
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2"
                size="icon-sm"
              />
            }
          >
            <XIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

interface EditorDialogHeaderProps {
  title: string;
  description?: string;
}

function EditorDialogHeader({ title, description }: EditorDialogHeaderProps) {
  return (
    <DialogHeader>
      <DialogTitle className="text-primary">{title}</DialogTitle>
      {description ? (
        <DialogDescription className="text-secondary">
          {description}
        </DialogDescription>
      ) : null}
    </DialogHeader>
  );
}

interface EditorDialogActionsProps {
  cancelLabel?: string;
  confirmLabel: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
}

function EditorDialogActions({
  cancelLabel = "Cancel",
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
}: EditorDialogActionsProps) {
  return (
    <DialogFooter className="mt-1 gap-3 border-0 bg-transparent p-0 sm:justify-end">
      <DialogClose render={<Button variant="outline" onClick={onCancel} />}>
        {cancelLabel}
      </DialogClose>
      <Button
        className="rounded-xl bg-brand text-primary-foreground hover:bg-brand/90 disabled:bg-brand/50 disabled:text-primary-foreground/90 disabled:opacity-100"
        disabled={confirmDisabled}
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
    </DialogFooter>
  );
}

interface EditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
}

function EditorDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled,
}: EditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent>
        <EditorDialogHeader title={title} description={description} />
        {children}
        <EditorDialogActions
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          onCancel={onCancel}
          onConfirm={onConfirm}
          confirmDisabled={confirmDisabled}
        />
      </EditorDialogContent>
    </Dialog>
  );
}

export {
  Dialog,
  DialogTrigger,
  EditorDialog,
  EditorDialogActions,
  EditorDialogContent,
  EditorDialogHeader,
};
