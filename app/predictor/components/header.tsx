"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Bell, Settings } from "lucide-react";

export function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border-dark/30 bg-background-dark/80 px-8 backdrop-blur-sm">
      <div className="flex flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary-dark" />
          <Input
            type="search"
            placeholder="Search property, neighborhood, or postal code…"
            className="h-10 w-full rounded-lg border-none bg-surface-dark pl-12 text-sm text-text-primary-dark placeholder:text-text-secondary-dark focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-lg bg-surface-dark text-text-secondary-dark hover:text-text-primary-dark hover:bg-surface-dark/80"
        >
          <Bell className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-lg bg-surface-dark text-text-secondary-dark hover:text-text-primary-dark hover:bg-surface-dark/80"
        >
          <Settings className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=User" />
          <AvatarFallback>JS</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
