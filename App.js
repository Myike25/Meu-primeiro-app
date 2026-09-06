import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  TouchableOpacity, 
  FlatList, 
  StatusBar,
  Modal,
  TextInput,
  ScrollView,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@frota_lancamentos_v1';

export default function App() {
  const [lancamentos, setLancamentos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  // Campos do Formulário
  const [tipo, setTipo] = useState('Despesa'); // 'Despesa' ou 'Receita'
  const [categoria, setCategoria] = useState('');
  const [valor, setValor] = useState('');
  const [veiculo, setVeiculo] = useState('');
  const [km, setKm] = useState('');

  // Carregar lançamentos salvos no AsyncStorage ao abrir o app
  useEffect(() => {
    carregarDados();
  }, []);

  // Salvar lançamentos no AsyncStorage sempre que a lista for alterada
  useEffect(() => {
    salvarDados(lancamentos);
  }, [lancamentos]);

  const carregarDados = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        setLancamentos(JSON.parse(jsonValue));
      } else {
        // Dados iniciais de exemplo caso o armazenamento esteja vazio
        setLancamentos([
          { id: '1', tipo: 'Despesa', categoria: 'Combustível', valor: 220.00, veiculo: 'Logan (ABC-1234)', data: '01/09/2026', km: '215 km' },
          { id: '2', tipo: 'Despesa', categoria: 'Manutenção (Óleo)', valor: 180.00, veiculo: 'Logan (ABC-1234)', data: '28/08/2026', km: '1.200 km' },
          { id: '3', tipo: 'Receita', categoria: 'Ganho Bruto Uber', valor: 450.00, veiculo: 'Logan (ABC-1234)', data: '01/09/2026', km: '215 km' },
        ]);
      }
    } catch (e) {
      console.error('Erro ao carregar os dados:', e);
    }
  };

  const salvarDados = async (dados) => {
    try {
      const jsonValue = JSON.stringify(dados);
      await AsyncStorage.getItem(STORAGE_KEY);
      await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
      console.error('Erro ao salvar os dados:', e);
    }
  };

  const adicionarLancamento = () => {
    if (!categoria.trim() || !valor.trim()) {
      Alert.alert('Atenção', 'Por favor, preencha pelo menos a Categoria e o Valor.');
      return;
    }

    const valorNumerico = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNumerico)) {
      Alert.alert('Valor inválido', 'Digite um número válido para o valor.');
      return;
    }

    const dataHoje = new Date().toLocaleDateString('pt-BR');

    const novoItem = {
      id: Date.now().toString(),
      tipo,
      categoria,
      valor: valorNumerico,
      veiculo: veiculo || 'Não informado',
      km: km ? `${km} km` : 'N/I',
      data: dataHoje,
    };

    setLancamentos([novoItem, ...lancamentos]);

    // Limpar formulário e fechar Modal
    setCategoria('');
    setValor('');
    setVeiculo('');
    setKm('');
    setTipo('Despesa');
    setModalVisible(false);
  };

  // Cálculos dinâmicos
  const totalDespesas = lancamentos
    .filter(item => item.tipo === 'Despesa')
    .reduce((acc, item) => acc + item.valor, 0);

  const totalReceitas = lancamentos
    .filter(item => item.tipo === 'Receita')
    .reduce((acc, item) => acc + item.valor, 0);

  const saldoLiquido = totalReceitas - totalDespesas;

  const renderItem = ({ item }) => (
    <View style={styles.cardItem}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.categoria}</Text>
        <Text style={[styles.cardValor, item.tipo === 'Receita' ? styles.valorReceita : styles.valorDespesa]}>
          {item.tipo === 'Receita' ? '+' : '-'} R$ {item.valor.toFixed(2).replace('.', ',')}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardSubtext}>Veículo: {item.veiculo}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardSubtext}>Data: {item.data}</Text>
        <Text style={styles.cardSubtext}>Odômetro: {item.km}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e293b" />
      
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gestão de Frota & Viagens</Text>
        <Text style={styles.headerSubtitle}>Painel de Controle Financeiro</Text>
      </View>

      {/* Cards de Resumo */}
      <View style={styles.metricsContainer}>
        <View style={[styles.metricCard, { borderLeftColor: '#ef4444' }]}>
          <Text style={styles.metricLabel}>Despesas</Text>
          <Text style={[styles.metricValue, { color: '#f87171' }]}>
            R$ {totalDespesas.toFixed(2).replace('.', ',')}
          </Text>
        </View>
        <View style={[styles.metricCard, { borderLeftColor: '#22c55e' }]}>
          <Text style={styles.metricLabel}>Receita Bruta</Text>
          <Text style={[styles.metricValue, { color: '#4ade80' }]}>
            R$ {totalReceitas.toFixed(2).replace('.', ',')}
          </Text>
        </View>
        <View style={[styles.metricCard, { borderLeftColor: '#3b82f6' }]}>
          <Text style={styles.metricLabel}>Saldo Líquido</Text>
          <Text style={[styles.metricValue, { color: saldoLiquido >= 0 ? '#38bdf8' : '#f87171' }]}>
            R$ {saldoLiquido.toFixed(2).replace('.', ',')}
          </Text>
        </View>
      </View>

      {/* Lista de Histórico */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Últimos Registros</Text>
        <FlatList
          data={lancamentos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Botão de Novo Registro */}
      <TouchableOpacity 
        style={styles.fabButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabButtonText}>+ Novo Lançamento</Text>
      </TouchableOpacity>

      {/* Modal / Formulário de Cadastro */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Novo Lançamento</Text>

              {/* Seletor Tipo: Despesa ou Receita */}
              <View style={styles.typeSelectorContainer}>
                <TouchableOpacity 
                  style={[styles.typeButton, tipo === 'Despesa' && styles.typeButtonSelectedDespesa]}
                  onPress={() => setTipo('Despesa')}
                >
                  <Text style={styles.typeButtonText}>Despesa</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.typeButton, tipo === 'Receita' && styles.typeButtonSelectedReceita]}
                  onPress={() => setTipo('Receita')}
                >
                  <Text style={styles.typeButtonText}>Receita Bruta</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Descrição / Categoria *</Text>
              <TextInput 
                style={styles.input}
                placeholder="Ex: Combustível, Óleo, Ganhos Uber..."
                placeholderTextColor="#64748b"
                value={categoria}
                onChangeText={setCategoria}
              />

              <Text style={styles.inputLabel}>Valor (R$) *</Text>
              <TextInput 
                style={styles.input}
                placeholder="Ex: 150.00"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={valor}
                onChangeText={setValor}
              />

              <Text style={styles.inputLabel}>Veículo (Apelido ou Placa)</Text>
              <TextInput 
                style={styles.input}
                placeholder="Ex: Logan - ABC1234"
                placeholderTextColor="#64748b"
                value={veiculo}
                onChangeText={setVeiculo}
              />

              <Text style={styles.inputLabel}>Km / Odômetro Atual</Text>
              <TextInput 
                style={styles.input}
                placeholder="Ex: 45200"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={km}
                onChangeText={setKm}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.buttonCancel]} 
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.buttonCancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.buttonSave]} 
                  onPress={adicionarLancamento}
                >
                  <Text style={styles.buttonSaveText}>Salvar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 3,
    borderLeftWidth: 4,
  },
  metricLabel: {
    fontSize: 10,
    color: '#94a3b8',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  sectionContainer: {
    flex: 1,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 12,
  },
  cardItem: {
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
  },
  cardValor: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  valorReceita: {
    color: '#4ade80',
  },
  valorDespesa: {
    color: '#f87171',
  },
  cardBody: {
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  cardSubtext: {
    fontSize: 12,
    color: '#94a3b8',
  },
  fabButton: {
    backgroundColor: '#2563eb',
    margin: 16,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  fabButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 16,
    textAlign: 'center',
  },
  typeSelectorContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 4,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  typeButtonSelectedDespesa: {
    backgroundColor: '#ef4444',
  },
  typeButtonSelectedReceita: {
    backgroundColor: '#22c55e',
  },
  typeButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  inputLabel: {
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  buttonCancel: {
    backgroundColor: '#334155',
  },
  buttonSave: {
    backgroundColor: '#2563eb',
  },
  buttonCancelText: {
    color: '#94a3b8',
    fontWeight: 'bold',
  },
  buttonSaveText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});