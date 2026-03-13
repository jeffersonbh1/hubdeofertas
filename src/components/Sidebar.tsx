import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  LogOut,
  ShoppingCart,
  TrendingUp,
  Package,
  User,
  Building2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
}

export default function Sidebar({ expanded, setExpanded }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: FileText, label: 'Minhas Cotações', path: '/quotes' },
    { icon: Package, label: 'Produtos', path: '/products' },
    { icon: TrendingUp, label: 'Relatórios', path: '/reports' },
    { icon: User, label: 'Comprador', path: '/profile' },
  ];

  const adminItems = [
    { icon: Building2, label: 'Cadastro de Empresas', path: '/admin/companies' },
    { icon: Users, label: 'Gestão de Usuários', path: '/admin/users' },
    { icon: Users, label: 'Gestão de fornecedores', path: '/admin/suppliers' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside 
      className={cn(
        "h-screen bg-white border-r border-neutral-200 flex flex-col transition-all duration-300 ease-in-out sticky top-0",
        expanded ? "w-64" : "w-20"
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between h-20">
        <div className={cn("flex items-center gap-3 overflow-hidden transition-all", expanded ? "opacity-100" : "opacity-0 w-0")}>
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
            <ShoppingCart className="text-white w-4 h-4" />
          </div>
          <span className="font-bold text-neutral-900 whitespace-nowrap">BidHub</span>
        </div>
        {!expanded && (
          <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center mx-auto">
            <ShoppingCart className="text-white w-5 h-5" />
          </div>
        )}
      </div>

      {/* Toggle Button */}
      <button 
        onClick={() => setExpanded(!expanded)}
        className="absolute -right-3 top-24 w-6 h-6 bg-white border border-neutral-200 rounded-full flex items-center justify-center text-neutral-400 hover:text-emerald-600 hover:border-emerald-200 transition-colors shadow-sm z-10"
      >
        {expanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      {/* User Info (Expanded) */}
      {expanded && user && (
        <div className="px-4 py-4 mb-2">
          <div className="bg-neutral-50 rounded-2xl p-3 border border-neutral-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-neutral-900 truncate">{user.name}</p>
                <p className="text-xs text-neutral-500 truncate capitalize">{user.profile_name}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <nav className="flex-1 px-3 space-y-1 mt-2 overflow-y-auto">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative",
                isActive 
                  ? "bg-emerald-50 text-emerald-700 font-medium" 
                  : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
              )}
            >
              <item.icon size={20} className={cn("shrink-0", isActive ? "text-emerald-600" : "text-neutral-400 group-hover:text-neutral-900")} />
              <span className={cn(
                "whitespace-nowrap transition-all duration-300",
                expanded ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden"
              )}>
                {item.label}
              </span>
              
              {!expanded && (
                <div className="absolute left-full ml-6 px-2 py-1 bg-neutral-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}

        {user?.profile_name === 'administrador' && (
          <>
            <div className={cn("px-3 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider", !expanded && "hidden")}>
              Administração
            </div>
            {adminItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={`admin-${index}`}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative",
                    isActive 
                      ? "bg-purple-50 text-purple-700 font-medium" 
                      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900"
                  )}
                >
                  <item.icon size={20} className={cn("shrink-0", isActive ? "text-purple-600" : "text-neutral-400 group-hover:text-neutral-900")} />
                  <span className={cn(
                    "whitespace-nowrap transition-all duration-300",
                    expanded ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden"
                  )}>
                    {item.label}
                  </span>
                  
                  {!expanded && (
                    <div className="absolute left-full ml-6 px-2 py-1 bg-neutral-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-neutral-100">
        <button 
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 p-3 rounded-xl text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-all group relative"
          )}
        >
          <LogOut size={20} className="shrink-0" />
          <span className={cn(
            "whitespace-nowrap transition-all duration-300",
            expanded ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden"
          )}>
            Sair
          </span>
          
          {!expanded && (
            <div className="absolute left-full ml-6 px-2 py-1 bg-red-600 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              Sair
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
