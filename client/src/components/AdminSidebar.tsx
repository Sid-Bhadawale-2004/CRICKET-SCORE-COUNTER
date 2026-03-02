import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Trophy,
  Users,
  UserCheck,
  Gamepad2,
  BarChart3,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: '/admin',
  },
  {
    label: 'Tournaments',
    icon: <Trophy className="w-5 h-5" />,
    path: '/admin/tournaments',
    children: [
      { label: 'Create Tournament', icon: null, path: '/admin/tournaments/create' },
      { label: 'View All', icon: null, path: '/admin/tournaments' },
    ],
  },
  {
    label: 'Teams',
    icon: <Users className="w-5 h-5" />,
    path: '/admin/teams',
    children: [
      // { label: 'Add Team', icon: null, path: '/admin/teams/create' },
      { label: 'Manage Teams', icon: null, path: '/admin/teams' },
    ],
  },
  {
    label: 'Players',
    icon: <UserCheck className="w-5 h-5" />,
    path: '/admin/players',
    children: [
      // { label: 'Add Player', icon: null, path: '/admin/players/create' },
      { label: 'Manage Players', icon: null, path: '/admin/players' },
    ],
  },
  {
    label: 'Matches',
    icon: <Gamepad2 className="w-5 h-5" />,
    path: '/admin/matches',
    children: [
      { label: 'Create Match', icon: null, path: '/admin/matches/create' },
      { label: 'View Matches', icon: null, path: '/admin/matches' },
    ],
  },
  // {
  //   label: 'Live Score',
  //   icon: <BarChart3 className="w-5 h-5" />,
  //   path: '/admin/score-counter',
  // },
];

export function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const NavItemComponent = ({ item, level = 0 }: { item: NavItem; level?: number }) => {
    const active = isActive(item.path);
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.label);

    return (
      <div key={item.label}>
        <Button
          variant={active ? 'default' : 'ghost'}
          className={cn(
            'w-full justify-start gap-3 mb-1',
            level > 0 && 'ml-4',
            active && 'bg-gradient-to-r from-blue-500 to-blue-600'
          )}
          onClick={() => {
            if (hasChildren) {
              toggleExpand(item.label);
            } else {
              navigate(item.path);
              setIsOpen(false);
            }
          }}
        >
          {item.icon}
          <span className={cn(!isOpen && 'hidden')}>{item.label}</span>
          {hasChildren && isOpen && (
            <ChevronDown
              className={cn(
                'w-4 h-4 ml-auto transition-transform',
                isExpanded && 'rotate-180'
              )}
            />
          )}
        </Button>
        {hasChildren && isExpanded && isOpen && (
          <div className="ml-2 border-l border-blue-200 dark:border-blue-800">
            {item.children.map((child) => (
              <NavItemComponent key={child.label} item={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-20 left-4 z-40 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-16 h-[calc(100vh-4rem)] bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-r border-slate-200 dark:border-slate-700 transition-all duration-300 z-30',
          isOpen ? 'w-64' : 'w-20'
        )}
      >
        <div className="p-4 space-y-2 overflow-y-auto h-full">
          {navItems.map((item) => (
            <NavItemComponent key={item.label} item={item} />
          ))}
        </div>
      </aside>

      {/* Main content offset */}
      <div className={cn('transition-all duration-300', isOpen ? 'md:ml-64' : 'md:ml-20')} />
    </>
  );
}