import { useEffect, useState } from 'react';
import reservasApi from '../services/reservasApi';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ReservaModal from '../components/ReservaModal';

interface Reserva {
  id: number;
  sala_id: number;
  responsavel: string;
  data_inicio: string;
  data_fim: string;
  descricao: string;
  cafe: boolean;
  quantidade_cafe?: number;
  sala?: { id: number; nome: string; local_id: number };
}

interface Local {
  id: number;
  nome: string;
}

interface Sala {
  id: number;
  nome: string;
  local_id: number;
}

export default function ReservasList() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReserva, setEditingReserva] = useState<Reserva | null>(null);
  const [locais, setLocais] = useState<Local[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Carregar reservas, locais e salas
  const carregarDados = async () => {
    try {
      const [reservasRes, locaisRes, salasRes] = await Promise.all([
        reservasApi.get('/reservas'),
        reservasApi.get('/locais'),
        reservasApi.get('/salas'),
      ]);
      setReservas(reservasRes.data);
      setLocais(locaisRes.data);
      setSalas(salasRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados', error);
      // Se token expirou, tenta refresh (simplificado)
      logout();
      navigate('/login');
    }
  };

  useEffect(() => {
    // Só carrega se o usuário estiver autenticado
    if (user) {
      carregarDados();
    }
  }, [user]);

  const handleExcluirSelecionados = async () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Excluir ${selectedIds.length} reserva(s) permanentemente?`)) {
      await reservasApi.delete('/reservas', { data: { ids: selectedIds } });
      setSelectedIds([]);
      carregarDados();
    }
  };

  const handleExcluirUma = async (id: number) => {
    if (confirm('Tem certeza que deseja excluir esta reserva?')) {
      await reservasApi.delete(`/reservas/${id}`);
      carregarDados();
    }
  };

  const handleSalvarReserva = async (dados: any) => {
    try {
      if (editingReserva) {
        await reservasApi.put(`/reservas/${editingReserva.id}`, dados);
      } else {
        await reservasApi.post('/reservas', dados);
      }
      setModalOpen(false);
      setEditingReserva(null);
      carregarDados();
    } catch (error: any) {
      // Propaga o erro para o modal tratar
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Reservas de Salas</h1>
          <div className="space-x-2">
            <button
              onClick={handleExcluirSelecionados}
              disabled={selectedIds.length === 0}
              className={`px-4 py-2 rounded ${
                selectedIds.length === 0
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              Excluir Selecionados ({selectedIds.length})
            </button>
            <button
              onClick={() => {
                setEditingReserva(null);
                setModalOpen(true);
              }}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
            >
              + Nova Reserva
            </button>
            <button
              onClick={logout}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Tabela de reservas */}
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    onChange={(e) =>
                      e.target.checked
                        ? setSelectedIds(reservas.map((r) => r.id))
                        : setSelectedIds([])
                    }
                    checked={selectedIds.length === reservas.length && reservas.length > 0}
                  />
                </th>
                <th className="px-4 py-3 text-left">Local</th>
                <th className="px-4 py-3 text-left">Sala</th>
                <th className="px-4 py-3 text-left">Responsável</th>
                <th className="px-4 py-3 text-left">Início</th>
                <th className="px-4 py-3 text-left">Fim</th>
                <th className="px-4 py-3 text-left">Descrição</th>
                <th className="px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reservas.map((reserva) => {
                const sala = salas.find((s) => s.id === reserva.sala_id);
                const local = locais.find((l) => l.id === sala?.local_id);
                
                // Formata data/hora sem conversão de timezone
                const formatarData = (isoString: string) => {
                  const data = new Date(isoString);
                  return data.toLocaleString('pt-BR', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric',
                    hour: '2-digit', 
                    minute: '2-digit'
                  });
                };
                
                return (
                  <tr key={reserva.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(reserva.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds([...selectedIds, reserva.id]);
                          } else {
                            setSelectedIds(selectedIds.filter((id) => id !== reserva.id));
                          }
                        }}
                      />
                    </td>
                    <td className="px-4 py-2">{local?.nome || '-'}</td>
                    <td className="px-4 py-2">{sala?.nome || reserva.sala_id}</td>
                    <td className="px-4 py-2">{reserva.responsavel}</td>
                    <td className="px-4 py-2">{formatarData(reserva.data_inicio)}</td>
                    <td className="px-4 py-2">{formatarData(reserva.data_fim)}</td>
                    <td className="px-4 py-2 truncate max-w-xs">{reserva.descricao}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingReserva(reserva);
                          setModalOpen(true);
                        }}
                        className="text-blue-500 hover:text-blue-700 mr-2"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleExcluirUma(reserva.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })}
              {reservas.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    Nenhuma reserva encontrada. Clique em "Nova Reserva" para criar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de criação/edição */}
      {modalOpen && (
        <ReservaModal
          locais={locais}
          salas={salas}
          initialData={editingReserva}
          onClose={() => {
            setModalOpen(false);
            setEditingReserva(null);
          }}
          onSave={handleSalvarReserva}
        />
      )}
    </div>
  );
}