import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  PlusCircle, 
  LayoutGrid, 
  Settings, 
  Bell, 
  Search,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  HelpCircle,
  Ticket,
  Users,
  BarChart3,
  FileText,
  ShieldCheck,
  UserCircle,
  Check
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { useTickets } from '../../context/TicketContext';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Support Tickets', href: '/create', icon: Ticket },
  { name: 'Kanban Board', href: '/kanban', icon: LayoutGrid },
];

const secondaryNav = [
  { name: 'DISHA Board', href: '/kanban?role=DISHA Support Center', icon: BarChart3 },
  { name: 'IITH Board', href: '/kanban?role=IITH Support Service Center', icon: Users },
];

export default function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { currentUser, tickets, availableUsers, switchUser } = useTickets();
  
  const newTicketsCount = tickets.filter(t => t.status === 'New').length;

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href.split('?')[0]) && 
           (href.includes('?') ? location.search.includes(href.split('?')[1]) : !location.search);
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-sidebar">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-muted/30">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/20">
            <span className="text-xl font-bold text-secondary">D</span>
          </div>
          <div>
            <span className="text-lg font-display font-bold text-sidebar-foreground">
              DISHA
            </span>
            <p className="text-xs text-sidebar-foreground/60">Support Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${active 
                      ? 'bg-sidebar-foreground/10 text-sidebar-foreground' 
                      : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/5'
                    }
                  `}
                >
                  <item.icon className={`h-5 w-5 ${active ? 'text-secondary' : ''}`} />
                  {item.name}
                  {item.name === 'Dashboard' && newTicketsCount > 0 && (
                    <Badge className="ml-auto h-5 px-1.5 text-[10px] font-semibold bg-secondary text-secondary-foreground">
                      {newTicketsCount}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>

          <Separator className="my-4 bg-sidebar-muted/30" />

          <p className="px-3 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider mb-2">
            Quick Access
          </p>
          <nav className="space-y-1">
            {secondaryNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${active 
                      ? 'bg-sidebar-foreground/10 text-sidebar-foreground' 
                      : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/5'
                    }
                  `}
                >
                  <item.icon className={`h-5 w-5 ${active ? 'text-secondary' : ''}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        {/* User Profile */}
        <div className="p-4 border-t border-sidebar-muted/30">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 ring-2 ring-secondary/30">
              <AvatarImage src="" />
              <AvatarFallback className="bg-secondary text-secondary-foreground text-sm font-medium">
                {currentUser.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                {currentUser.role}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/10">
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-2 mb-1">
                    {currentUser.isSupport ? (
                      <ShieldCheck className="h-4 w-4 text-secondary" />
                    ) : (
                      <UserCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="font-medium">{currentUser.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{currentUser.role}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                  Switch User (Demo)
                </DropdownMenuLabel>
                {availableUsers?.map((user) => (
                  <DropdownMenuItem 
                    key={user.id}
                    onClick={() => switchUser(user.id)}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      {user.isSupport ? (
                        <ShieldCheck className="h-4 w-4 text-secondary" />
                      ) : (
                        <UserCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                      <div>
                        <p className="text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.role}</p>
                      </div>
                    </div>
                    {currentUser.id === user.id && (
                      <Check className="h-4 w-4 text-secondary" />
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* Role Badge */}
          <div className="px-4 pb-3">
            <Badge 
              variant="outline" 
              className={`w-full justify-center py-1 text-xs ${
                currentUser.isSupport 
                  ? 'border-secondary/50 text-secondary bg-secondary/10' 
                  : 'border-muted-foreground/30 text-muted-foreground bg-muted/30'
              }`}
            >
              {currentUser.isSupport ? (
                <><ShieldCheck className="h-3 w-3 mr-1" /> Support Executive</>
              ) : (
                <><UserCircle className="h-3 w-3 mr-1" /> Staff Member</>
              )}
            </Badge>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-40 glass-strong border-b border-border h-16">
          <div className="flex items-center justify-between h-full px-4 sm:px-6 lg:px-8">
            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Search */}
            <div className="flex-1 max-w-xl mx-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Search tickets..." 
                  className="w-full pl-9 h-10 bg-muted/50 border-0 focus-visible:bg-background focus-visible:ring-1"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative h-10 w-10">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive" />
              </Button>

              {/* Mobile user avatar */}
              <div className="lg:hidden">
                <Avatar className="h-9 w-9">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                    {currentUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar lg:hidden"
              >
                {/* Close button */}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-4 right-4 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/10"
                  onClick={() => setSidebarOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>

                {/* Logo */}
                <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-muted/30">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/20">
                    <span className="text-xl font-bold text-secondary">D</span>
                  </div>
                  <div>
                    <span className="text-lg font-display font-bold text-sidebar-foreground">
                      DISHA
                    </span>
                    <p className="text-xs text-sidebar-foreground/60">Support Portal</p>
                  </div>
                </div>

                {/* Navigation */}
                <ScrollArea className="flex-1 px-3 py-4">
                  <nav className="space-y-1">
                    {navigation.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`
                            flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                            transition-all duration-200
                            ${active 
                              ? 'bg-sidebar-foreground/10 text-sidebar-foreground' 
                              : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/5'
                            }
                          `}
                        >
                          <item.icon className={`h-5 w-5 ${active ? 'text-secondary' : ''}`} />
                          {item.name}
                        </Link>
                      );
                    })}
                  </nav>

                  <Separator className="my-4 bg-sidebar-muted/30" />

                  <p className="px-3 text-xs font-medium text-sidebar-foreground/50 uppercase tracking-wider mb-2">
                    Quick Access
                  </p>
                  <nav className="space-y-1">
                    {secondaryNav.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`
                            flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                            transition-all duration-200
                            ${active 
                              ? 'bg-sidebar-foreground/10 text-sidebar-foreground' 
                              : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/5'
                            }
                          `}
                        >
                          <item.icon className={`h-5 w-5 ${active ? 'text-secondary' : ''}`} />
                          {item.name}
                        </Link>
                      );
                    })}
                  </nav>
                </ScrollArea>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
