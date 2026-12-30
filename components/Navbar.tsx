'use client';

import Image from '@/components/ui/StudioImage';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Search, Scan, Aperture, X, UserRound, ArrowUpRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/lib/AuthContext';

const destinations = [
  { href: '/#plans', label: 'Plans' },
  { href: '/locations', label: 'Locations' },
  { href: '/guides', label: 'Guides' },
  { href: '/about', label: 'About' },
];

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" aria-label="@ Studio ON home" onClick={onClick}
      className="mobile-touch-target gap-1.5 whitespace-nowrap rounded-sm active:opacity-60">
      <Image src="/logo.png" width={32} height={32} alt="" className="size-8 object-contain data-pending:rounded-full" />
      <span className="text-[15px] font-semibold tracking-tight">Studio ON</span>
    </Link>
  );
}

function MobileNav() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const menuContent = useRef<HTMLDivElement>(null);
  const closeMenu = () => menu.current?.close();
  const plan = pathname.startsWith('/plan/') ? pathname.split('/')[2] : null;
  const bookingHref = plan ? `/book?plan=${plan}` : '/book';
  const hasMobileBookingButton = pathname === '/' || !!plan;

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    desktop.addEventListener('change', closeMenu);
    window.addEventListener('popstate', closeMenu);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      window.removeEventListener('popstate', closeMenu);
    };
  }, []);

  // The booking step controls replace the site header throughout checkout.
  if (pathname === '/book') return null;

  return (
    <nav aria-label="Main" className="bg-page fixed inset-x-0 top-0 z-50 text-black lg:hidden">
      <div className="mobile-nav-row">
        <Brand />
        <div className="flex items-center gap-2">
          {hasMobileBookingButton && (
            <Link href="/#plans" className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm font-medium active:opacity-60 md:hidden">
              Plans
            </Link>
          )}
          <Link href={bookingHref}
            className={`inline-flex min-h-11 items-center rounded-full active:opacity-70 ${hasMobileBookingButton ? 'max-md:hidden' : ''}`}>
            <span className="rounded-full bg-black px-4 py-2 text-sm font-medium whitespace-nowrap text-white">Book now</span>
          </Link>
          <button type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="mobile-menu"
            className="grid size-11 place-items-center rounded-full active:bg-black/5"
            onClick={() => {
              menu.current?.showModal();
              menuContent.current?.focus();
            }}>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 8.5h18M3 15.5h18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <dialog ref={menu} id="mobile-menu" aria-label="Site navigation"
        className="fixed inset-x-0 top-0 bottom-auto m-0 max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain rounded-b-3xl bg-page text-black backdrop:bg-black/30"
        onClick={event => { if (event.target === event.currentTarget) closeMenu(); }}>
        <div ref={menuContent} tabIndex={-1} className="outline-none">
          <div className="mobile-nav-row">
            <Brand onClick={closeMenu} />
            <button type="button" aria-label="Close menu" onClick={closeMenu}
              className="grid size-11 place-items-center rounded-full active:bg-black/5">
              <X size={24} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          <div className="mobile-safe-px mobile-safe-pb">
            <div className="flex flex-col px-1 py-3">
              {destinations.map(({ href, label }) => (
                <Link key={href} href={href} onClick={closeMenu}
                  aria-current={pathname === href ? 'page' : undefined}
                  className="flex min-h-13 items-center rounded-sm text-2xl font-medium tracking-tight active:opacity-50 aria-[current]:underline aria-[current]:underline-offset-4">
                  {label}
                </Link>
              ))}
            </div>
            {loading ? (
              <div className="mx-1 flex h-14 items-center"><Skeleton className="h-4 w-28 rounded-md" /></div>
            ) : (
              <Link href={user ? '/profile' : bookingHref} onClick={closeMenu}
                className="mx-1 flex min-h-14 items-center justify-between font-medium active:opacity-60">
                {user ? <>Profile <UserRound size={19} aria-hidden /></> : <>Book a session <ArrowUpRight size={20} aria-hidden /></>}
              </Link>
            )}
          </div>
        </div>
      </dialog>
    </nav>
  );
}

export default function Navbar() {
  const { user, signOut, loading } = useAuth();

  return (
    <>
      <MobileNav />
      <nav aria-label="Main" className="bg-page fixed inset-x-0 top-0 z-50 hidden items-center justify-between gap-4 px-6 py-3 text-black whitespace-nowrap lg:flex xl:grid xl:grid-cols-[1fr_420px_1fr]">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Brand />
          <div className="flex items-center">
            <Link href="/locations" className="mobile-touch-target px-4 text-sm font-medium hover:text-black/60 transition-colors">
              Locations
            </Link>
            <Link href="/#plans" className="mobile-touch-target px-4 text-sm font-medium hover:text-black/60 transition-colors">
              Plans
            </Link>
            <Link href="/about" className="mobile-touch-target px-4 text-sm font-medium hover:text-black/60 transition-colors">
              About
            </Link>
          </div>
        </div>

        {/* Center Section - Search */}
        <div className="flex min-w-0 items-center h-10 bg-black/5 rounded-full w-[420px] px-4 focus-within:ring-2">
          <Search size={18} className="text-black/55 mr-3" />
          <input
            type="text"
            placeholder="Search location or style..."
            className="min-w-0 flex-1 bg-transparent outline-none text-sm text-black placeholder:text-black/55"
          />
          <div className="flex items-center gap-3 text-black/55">
            <Scan size={18} className="hover:text-black cursor-pointer transition-colors" />
            <Aperture size={18} className="hover:text-black cursor-pointer transition-colors" />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center justify-end gap-4">
          {loading ? (
            <>
              <Skeleton className="h-3.5 w-10 rounded-md" />
              <Skeleton className="h-11 w-26 rounded-full" />
            </>
          ) : user ? (
            <>
              <Link href="/profile" className="mobile-touch-target text-sm font-medium text-black hover:text-gray-600 transition-colors">
                Profile
              </Link>
              <button onClick={signOut} className="h-11 px-5 bg-black text-white rounded-full text-sm font-medium hover:bg-black/80 transition-colors inline-flex items-center justify-center">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/book" className="mobile-touch-target text-sm font-medium text-black hover:text-gray-600 transition-colors">
                Login
              </Link>
              <Link href="/book" className="h-11 px-5 bg-black text-white rounded-full text-sm font-medium hover:bg-black/80 transition-colors inline-flex items-center justify-center">
                Book now
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
