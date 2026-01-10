"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, User, LogOut, ExternalLink, ChevronDown, Coins, Wallet, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePrivyMovement } from "@/hooks/use-privy-movement";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isConnected, address, disconnect, balance, walletType, explorerUrl } = usePrivyMovement();

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <header className="border-b border-border relative bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xl group-hover:scale-110 transition-transform">
            S
          </div>
          <span className="text-2xl font-bold text-foreground hover:text-primary transition-colors">
            SPARK
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/" className="text-foreground/80 hover:text-primary transition-colors font-medium">
            Discover
          </Link>
          <Link href="/matches" className="text-foreground/80 hover:text-primary transition-colors font-medium">
            Matches
          </Link>
          <a
            href="https://docs.movementnetwork.xyz/devs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground/80 hover:text-primary transition-colors flex items-center font-medium"
          >
            Docs <ExternalLink className="ml-1 h-3 w-3" />
          </a>

          <div className="h-6 w-px bg-border mx-2" />

          <ThemeToggle />

          {isConnected && address ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center space-x-2 border-primary/20 hover:border-primary/50 bg-primary/5 h-10">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-mono text-sm font-bold">{balance || "0.00"} MOVE</span>
                  </div>
                  <div className="h-4 w-px bg-border mx-1" />
                  <span className="font-mono text-xs opacity-70">{truncateAddress(address)}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2">
                <DropdownMenuLabel className="flex flex-col gap-1 p-3">
                  <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Connected via</span>
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{walletType}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground mt-1 break-all">{address}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2">
                  <div className="bg-primary/5 rounded-lg p-3 flex justify-between items-center mb-2 border border-primary/10">
                    <div className="flex items-center gap-2 text-primary">
                      <Coins className="h-4 w-4" />
                      <span className="text-xs font-bold uppercase">Balance</span>
                    </div>
                    <span className="font-mono font-black text-lg">{balance || "0.00"} MOVE</span>
                  </div>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center cursor-pointer py-2">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(explorerUrl, '_blank')} className="py-2">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  <span>View on Explorer</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open('https://faucet.movementnetwork.xyz/', '_blank')} className="py-2 text-amber-500 focus:text-amber-500">
                  <Zap className="mr-2 h-4 w-4" />
                  <span>Get MOVE (Faucet)</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={disconnect} className="text-destructive focus:text-destructive py-2">
                  <span>Disconnect Wallet</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="default" size="sm" className="font-semibold shadow-lg shadow-primary/20">
              Connect Wallet
            </Button>
          )}
        </nav>

        {/* Mobile Navigation Toggle */}
        <div className="md:hidden flex items-center space-x-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-background border-b border-border shadow-2xl animate-in slide-in-from-top-4 duration-200">
          <nav className="container mx-auto px-4 py-6 flex flex-col space-y-4">
            <Link
              href="/"
              className="text-lg font-medium hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Discover
            </Link>
            <Link
              href="/matches"
              className="text-lg font-medium hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Matches
            </Link>
            <a
              href="https://docs.movementnetwork.xyz/devs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-medium hover:text-primary transition-colors flex items-center"
              onClick={() => setMobileMenuOpen(false)}
            >
              Docs <ExternalLink className="ml-2 h-4 w-4" />
            </a>
            <DropdownMenuSeparator />
            {isConnected && address ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">{walletType}</span>
                    <span className="font-mono text-xs opacity-70">{truncateAddress(address)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 text-primary font-bold">
                      <Coins className="h-4 w-4" />
                      <span>Balance</span>
                    </div>
                    <span className="font-mono font-black text-xl">{balance || "0.00"} MOVE</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={() => window.open(explorerUrl, '_blank')} className="w-full">
                    <ExternalLink className="mr-2 h-4 w-4" /> Explorer
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.open('https://faucet.movementnetwork.xyz/', '_blank')} className="w-full text-amber-500">
                    <Zap className="mr-2 h-4 w-4" /> Faucet
                  </Button>
                </div>
                <Button variant="destructive" size="sm" onClick={disconnect} className="w-full">
                  Disconnect Wallet
                </Button>
              </div>
            ) : (
              <Button className="w-full">Connect Wallet</Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
