import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Save, CheckCircle, AlertCircle, Briefcase, Building2 } from 'lucide-react';
import { motion } from 'motion/react';

interface Segment {
  id: number;
  nome_segmento: string;
  status: string;
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [expanded, setExpanded] = useState(true);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // Segments state
  const [allSegments, setAllSegments] = useState<Segment[]>([]);
  const [selectedSegments, setSelectedSegments] = useState<number[]>([]);
  const [isLoadingSegments, setIsLoadingSegments] = useState(true);

  useEffect(() => {
    const fetchSegmentsData = async () => {
      if (!user?.id) return;
      
      try {
        // Fetch all available segments
        const allRes = await fetch('/api/segments');
        const allData = await allRes.json();
        if (allData.success) {
          setAllSegments(allData.segments);
        }

        // Fetch user's selected segments
        const userRes = await fetch(`/api/users/${user.id}/segments`);
        const userData = await userRes.json();
        if (userData.success) {
          setSelectedSegments(userData.segmentIds);
        }
      } catch (err) {
        console.error('Error fetching segments:', err);
      } finally {
        setIsLoadingSegments(false);
      }
    };

    fetchSegmentsData();
  }, [user?.id]);

  const handleSegmentToggle = (segmentId: number) => {
    setSelectedSegments(prev => 
      prev.includes(segmentId) 
        ? prev.filter(id => id !== segmentId) 
        : [...prev, segmentId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: user?.id, 
          name, 
          email, 
          password,
          segmentIds: selectedSegments
        }),
      });

      const data = await response.json();

      if (data.success) {
        updateUser(data.user);
        setMessage({ type: 'success', text: 'Dados atualizados com sucesso!' });
        setPassword('');
      } else {
        setMessage({ type: 'error', text: data.message || 'Erro ao atualizar dados.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Erro de conexão com o servidor.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-neutral-50 font-sans">
      <Sidebar expanded={expanded} setExpanded={setExpanded} />
      
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <header className="mb-8">
            <h1 className="text-2xl font-bold text-neutral-900">Comprador</h1>
            <p className="text-neutral-500">Gerencie suas informações pessoais, empresa e segmentos de atuação.</p>
          </header>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden"
          >
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                {message && (
                  <div className={`p-4 rounded-xl text-sm flex items-center gap-2 ${
                    message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                  }`}>
                    {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    {message.text}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Basic Info */}
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
                      <User className="h-5 w-5 text-emerald-600" />
                      Informações do Usuário
                    </h2>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        Nome da Empresa
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Building2 className="h-4 w-4 text-neutral-400" />
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={user?.empresa_name || 'Não vinculada'}
                          className="block w-full pl-10 pr-3 py-2.5 bg-neutral-100 border border-neutral-200 rounded-xl text-neutral-500 sm:text-sm cursor-not-allowed"
                        />
                      </div>
                      <p className="text-[10px] text-neutral-400 mt-1">Este campo é gerenciado pelo administrador.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        Nome Completo
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-4 w-4 text-neutral-400" />
                        </div>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        E-mail
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-4 w-4 text-neutral-400" />
                        </div>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                        Nova Senha
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-4 w-4 text-neutral-400" />
                        </div>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="block w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Segments Selection */}
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-emerald-600" />
                      Segmentos de Atuação
                    </h2>
                    
                    <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-4 max-h-[300px] overflow-y-auto">
                      {isLoadingSegments ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600"></div>
                        </div>
                      ) : allSegments.length > 0 ? (
                        <div className="space-y-3">
                          {allSegments.map((segment) => (
                            <label 
                              key={segment.id} 
                              className="flex items-center p-3 bg-white rounded-xl border border-neutral-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all cursor-pointer group"
                            >
                              <input
                                type="checkbox"
                                checked={selectedSegments.includes(segment.id)}
                                onChange={() => handleSegmentToggle(segment.id)}
                                className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-neutral-300 rounded transition-all"
                              />
                              <span className="ml-3 text-sm text-neutral-700 group-hover:text-neutral-900 transition-colors">
                                {segment.nome_segmento}
                              </span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-neutral-500 text-center py-8">
                          Nenhum segmento disponível.
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400">
                      Selecione um ou mais segmentos que sua empresa atende.
                    </p>
                  </div>
                </div>

                <div className="pt-6 border-t border-neutral-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center justify-center py-3 px-8 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all disabled:opacity-50 shadow-lg shadow-emerald-100"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
