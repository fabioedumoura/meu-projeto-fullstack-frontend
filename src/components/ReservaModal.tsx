import { useState, useEffect } from 'react';

interface Local {
  id: number;
  nome: string;
}

interface Sala {
  id: number;
  nome: string;
  local_id: number;
}

interface Reserva {
  id?: number;
  sala_id: number;
  responsavel: string;
  data_inicio: string;
  data_fim: string;
  descricao: string;
  cafe: boolean;
  quantidade_cafe?: number | null;
}

interface Props {
  locais: Local[];
  salas: Sala[];
  initialData?: Reserva | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

export default function ReservaModal({ locais, salas, initialData, onClose, onSave }: Props) {
  const [localId, setLocalId] = useState<number>(0);
  const [salaId, setSalaId] = useState<number>(0);
  const [responsavel, setResponsavel] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cafe, setCafe] = useState(false);
  const [quantidadeCafe, setQuantidadeCafe] = useState<number | null>(null);
  const [error, setError] = useState('');

  // Preencher formulário se for edição
  useEffect(() => {
    if (initialData) {
      const sala = salas.find(s => s.id === initialData.sala_id);
      if (sala) setLocalId(sala.local_id);
      setSalaId(initialData.sala_id);
      setResponsavel(initialData.responsavel);
      setDataInicio(formatDateTimeLocal(initialData.data_inicio));
      setDataFim(formatDateTimeLocal(initialData.data_fim));
      setDescricao(initialData.descricao || '');
      setCafe(initialData.cafe);
      setQuantidadeCafe(initialData.quantidade_cafe || null);
    } else {
      // Reset
      setLocalId(0);
      setSalaId(0);
      setResponsavel('');
      setDataInicio('');
      setDataFim('');
      setDescricao('');
      setCafe(false);
      setQuantidadeCafe(null);
    }
  }, [initialData, salas]);

  const formatDateTimeLocal = (isoString: string) => {
    // Remove timezone e converte para formato datetime-local (YYYY-MM-DDTHH:mm)
    return isoString.slice(0, 16);
  };

  const salasFiltradas = salas.filter(s => s.local_id === localId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!salaId || !responsavel || !dataInicio || !dataFim) {
      setError('Todos os campos obrigatórios devem ser preenchidos.');
      return;
    }
    if (new Date(dataInicio) >= new Date(dataFim)) {
      setError('A data/hora de fim deve ser posterior ao início.');
      return;
    }
    if (cafe && (!quantidadeCafe || quantidadeCafe < 1)) {
      setError('Informe a quantidade de pessoas para o café.');
      return;
    }

    // Converte datetime-local para ISO mantendo o horário local
    const toISOLocal = (dateStr: string) => {
      return dateStr + ':00'; // datetime-local vem como "2026-05-12T14:00", adiciona segundos
    };

    try {
      await onSave({
        sala_id: salaId,
        responsavel,
        data_inicio: toISOLocal(dataInicio),
        data_fim: toISOLocal(dataFim),
        descricao,
        cafe,
        quantidade_cafe: cafe ? quantidadeCafe : null,
      });
    } catch (error: any) {
      // Exibe mensagem de erro do backend
      const mensagem = error.response?.data?.detail || 'Erro ao salvar reserva. Tente novamente.';
      setError(mensagem);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 max-h-screen overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">
          {initialData ? 'Editar Reserva' : 'Nova Reserva'}
        </h2>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
            <strong className="font-bold">Erro! </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Local */}
            <div>
              <label className="block text-gray-700 mb-1">Local *</label>
              <select
                value={localId}
                onChange={(e) => {
                  setLocalId(Number(e.target.value));
                  setSalaId(0);
                }}
                className="w-full border rounded px-3 py-2"
                required
              >
                <option value={0}>Selecione um local</option>
                {locais.map(local => (
                  <option key={local.id} value={local.id}>{local.nome}</option>
                ))}
              </select>
            </div>
            {/* Sala */}
            <div>
              <label className="block text-gray-700 mb-1">Sala *</label>
              <select
                value={salaId}
                onChange={(e) => setSalaId(Number(e.target.value))}
                className="w-full border rounded px-3 py-2"
                required
                disabled={!localId}
              >
                <option value={0}>Selecione uma sala</option>
                {salasFiltradas.map(sala => (
                  <option key={sala.id} value={sala.id}>{sala.nome}</option>
                ))}
              </select>
            </div>
            {/* Data Início */}
            <div>
              <label className="block text-gray-700 mb-1">Data e Hora Início *</label>
              <input
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>
            {/* Data Fim */}
            <div>
              <label className="block text-gray-700 mb-1">Data e Hora Fim *</label>
              <input
                type="datetime-local"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>
            {/* Responsável */}
            <div>
              <label className="block text-gray-700 mb-1">Responsável *</label>
              <input
                type="text"
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>
            {/* Café */}
            <div>
              <label className="flex items-center mt-6">
                <input
                  type="checkbox"
                  checked={cafe}
                  onChange={(e) => setCafe(e.target.checked)}
                  className="mr-2"
                />
                Solicitar Café
              </label>
            </div>
            {/* Quantidade de Café (condicional) */}
            {cafe && (
              <div>
                <label className="block text-gray-700 mb-1">Quantidade de Pessoas *</label>
                <input
                  type="number"
                  min="1"
                  value={quantidadeCafe || ''}
                  onChange={(e) => setQuantidadeCafe(Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
            )}
            {/* Descrição */}
            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-1">Descrição</label>
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                rows={3}
                className="w-full border rounded px-3 py-2"
              ></textarea>
            </div>
          </div>
          <div className="flex justify-end space-x-2 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded hover:bg-gray-100">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}