'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Map, Users, MessageCircleHeart, User, Lightbulb } from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { href: '/discover', label: 'Discover', icon: Compass },
  { href: '/missions', label: 'Misiones', icon: Map },
  { href: '/crews', label: 'Crews', icon: Users },
  { href: '/matches', label: 'Matches', icon: MessageCircleHeart, badge: 3 },
  { href: '/suggest', label: 'Sugerir', icon: Lightbulb },
  { href: '/profile', label: 'Perfil', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <div className="w-full max-w-md glass border-t border-mesh-border">
        <div className="flex items-center justify-around px-2 py-2 pb-safe">
          {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200',
                  isActive
                    ? 'text-mesh-violet-light'
                    : 'text-mesh-muted hover:text-mesh-text',
                )}
              >
                <div className="relative">
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    className={clsx(
                      'transition-all duration-200',
                      isActive && 'drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]',
                    )}
                  />
                  {badge && !isActive && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-mesh-coral rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </div>
                <span className={clsx('text-[10px] font-medium', isActive ? 'text-mesh-violet-light' : '')}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
