import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { Plus, Search, Filter, MoreVertical, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [expanded, setExpanded] = useState(true);
  const { user } = useAuth();

  const cotacoes = [
    { id: 'COT-001', title: 'Insumos de Escritório', date: '11 Mar 2026', status: 'Em Aberto', items: 12, value: 'R$ 1.250,00' },
    { id: 'COT-002', title: 'Manutenção Preventiva', date: '10 Mar 2026', status: 'Finalizada', items: 5, value: 'R$ 4.800,00' },
    { id: 'COT-003', title: 'Limpeza e Higiene', date: '08 Mar 2026', status: 'Aguardando', items: 24, value: 'R$ 890,00' },
    { id: 'COT-004', title: 'Equipamentos de TI', date: '05 Mar 2026', status: 'Em Aberto', items: 3, value: 'R$ 12.400,00' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Em Aberto': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Finalizada': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Aguardando': return 'bg-amber-50 text-amber-700 border-amber-100';
      default: return 'bg-neutral-50 text-neutral-700 border-neutral-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Em Aberto': return <Clock size={14} />;
      case 'Finalizada': return <CheckCircle2 size={14} />;
      case 'Aguardando': return <AlertCircle size={14} />;
      default: return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-neutral-50 font-sans">
      <Sidebar expanded={expanded} setExpanded={setExpanded} />
      
      <main className="flex-1 p-8">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
            <p className="text-neutral-500 text-sm">Olá, {user?.name || 'Usuário'}. Gerencie suas cotações no BidHub.</p>
          </div>
          <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all shadow-sm shadow-emerald-100">
            <Plus size={18} />
            Nova Cotação
          </button>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: 'Cotações Ativas', value: '12', color: 'text-blue-600' },
            { label: 'Economia este mês', value: 'R$ 2.450', color: 'text-emerald-600' },
            { label: 'Fornecedores Ativos', value: '48', color: 'text-purple-600' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm"
            >
              <p className="text-neutral-500 text-sm font-medium mb-1">{stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-semibold text-neutral-900">Cotações Recentes</h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Buscar cotação..." 
                  className="pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all w-full sm:w-64"
                />
              </div>
              <button className="p-2 text-neutral-500 hover:bg-neutral-50 rounded-lg border border-neutral-200 transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-50/50">
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Título</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Data</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Itens</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Valor Est.</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-neutral-500 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {cotacoes.map((item, i) => (
                  <tr key={i} className="hover:bg-neutral-50/50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-neutral-900">{item.id}</td>
                    <td className="px-6 py-4 text-sm text-neutral-600 font-medium">{item.title}</td>
                    <td className="px-6 py-4 text-sm text-neutral-500">{item.date}</td>
                    <td className="px-6 py-4 text-sm text-neutral-500">{item.items}</td>
                    <td className="px-6 py-4 text-sm text-neutral-900 font-semibold">{item.value}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                        {getStatusIcon(item.status)}
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-all">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 border-t border-neutral-100 flex items-center justify-between">
            <p className="text-sm text-neutral-500">Mostrando 4 de 12 cotações</p>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 disabled:opacity-50" disabled>Anterior</button>
              <button className="px-3 py-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900">Próximo</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
