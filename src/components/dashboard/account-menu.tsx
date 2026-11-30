"use client";

import { useRef } from "react";
import { LogOut } from "lucide-react";
import { Menu } from "@/components/system/menu";
import { SETTINGS_LINK } from "@/components/dashboard/dashboard-nav";

/**
 * Who is signed in, at the right of the top bar as on most web apps: an avatar
 * that opens Settings and Sign out. Signing out is a POST, so the item submits
 * a form that sits outside the menu.
 */
export function AccountMenu({ name, role }: { name: string; role: string }) {
  const signOut = useRef<HTMLFormElement>(null);
  return (
    <>
      <Menu
        label={name ? `Account, ${name}` : "Account"}
        align="end"
        variant="ghost"
        size="icon-sm"
        triggerClassName="rounded-full"
        header={
          <>
            <p className="truncate text-body font-medium text-foreground">{name}</p>
            <p className="text-label capitalize text-muted-foreground">{role}</p>
          </>
        }
        items={[
          { label: SETTINGS_LINK.label, href: SETTINGS_LINK.href, icon: SETTINGS_LINK.icon },
          { label: "Sign out", icon: LogOut, onSelect: () => signOut.current?.requestSubmit() },
        ]}
      >
        <span
          aria-hidden
          className="flex size-8 items-center justify-center rounded-full bg-foreground/[0.07] text-label font-semibold text-foreground"
        >
          {initials(name)}
        </span>
      </Menu>
      <form ref={signOut} action="/auth/signout" method="post" hidden />
    </>
  );
}

/** "Sam Carter" and "sam.carter@example.com" both give SC. */
function initials(name: string): string {
  const words = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?")[0];
  return letters.toUpperCase();
}
