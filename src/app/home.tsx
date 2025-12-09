import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Ponto } from '../types';

export default function HomeScreen() {
  const { user, pontos, baterPonto, finalizarPonto, logout, loading } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [baterPontoLoading, setBaterPontoLoading] = useState(false);

  useEffect(() => {
    if (!user && !loading) {
      router.replace('/');
    }
  }, [user, loading]);

  const handleBaterPonto = async () => {
    const pontoAberto = pontos.find((p) => !p.fim);
    
    if (pontoAberto) {
      Alert.alert(
        'Ponto Aberto',
        'Você já tem um ponto em aberto. Deseja finalizá-lo?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Finalizar',
            onPress: async () => {
              try {
                await finalizarPonto(pontoAberto.id);
                Alert.alert('Sucesso', 'Ponto finalizado com sucesso!');
              } catch (error) {
                Alert.alert('Erro', 'Não foi possível finalizar o ponto.');
              }
            },
          },
        ]
      );
    } else {
      // Usa requestAnimationFrame para garantir que a UI esteja renderizada
      requestAnimationFrame(async () => {
        // Pequeno delay para garantir renderização completa
        await new Promise(resolve => setTimeout(resolve, 50));
        
        try {
          // Não mostra loading durante abertura da câmera para evitar flash branco
          await baterPonto();
          Alert.alert('Sucesso', 'Ponto registrado com sucesso!');
        } catch (error) {
          Alert.alert('Erro', 'Não foi possível registrar o ponto.');
        }
      });
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const calcularDuracao = (inicio: Date, fim?: Date) => {
    if (!fim) return 'Em andamento';
    const diff = fim.getTime() - inicio.getTime();
    const horas = Math.floor(diff / (1000 * 60 * 60));
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${horas}h ${minutos}m`;
  };

  const calcularHorasExtras = () => {
    const pontosFechados = pontos.filter((p) => p.fim);
    const horasTrabalhadas = pontosFechados.reduce((total, ponto) => {
      if (ponto.fim) {
        const diff = ponto.fim.getTime() - ponto.inicio.getTime();
        const horas = diff / (1000 * 60 * 60);
        return total + horas;
      }
      return total;
    }, 0);

    // Considerando 8 horas por dia como padrão
    const diasTrabalhados = pontosFechados.length;
    const horasEsperadas = diasTrabalhados * 8;
    const horasExtras = horasTrabalhadas - horasEsperadas;

    return {
      total: horasTrabalhadas,
      extras: Math.max(0, horasExtras),
      dias: diasTrabalhados,
    };
  };

  const renderPonto = ({ item }: { item: Ponto }) => {
    const isAberto = !item.fim;
    
    return (
      <View style={[styles.pontoCard, isAberto && styles.pontoCardAberto]}>
        <View style={styles.pontoHeader}>
          <Text style={styles.pontoData}>{formatDate(item.inicio)}</Text>
          {isAberto && (
            <View style={styles.badgeAberto}>
              <Text style={styles.badgeText}>ABERTO</Text>
            </View>
          )}
        </View>
        <View style={styles.pontoInfo}>
          <View style={styles.pontoItem}>
            <Text style={styles.pontoLabel}>Início:</Text>
            <Text style={styles.pontoValue}>{formatTime(item.inicio)}</Text>
          </View>
          {item.fim ? (
            <View style={styles.pontoItem}>
              <Text style={styles.pontoLabel}>Fim:</Text>
              <Text style={styles.pontoValue}>{formatTime(item.fim)}</Text>
            </View>
          ) : (
            <View style={styles.pontoItem}>
              <Text style={styles.pontoLabel}>Fim:</Text>
              <Text style={styles.pontoValueAberto}>-</Text>
            </View>
          )}
        </View>
        <View style={styles.pontoDuracao}>
          <Text style={styles.duracaoLabel}>Duração:</Text>
          <Text style={[styles.duracaoValue, isAberto && styles.duracaoValueAberto]}>
            {calcularDuracao(item.inicio, item.fim)}
          </Text>
        </View>
        {item.localizacao && (
          <View style={styles.pontoLocalizacao}>
            <Text style={styles.localizacaoLabel}>📍 {item.localizacao}</Text>
          </View>
        )}
        {item.foto && (
          <View style={styles.pontoFoto}>
            <Image source={{ uri: item.foto }} style={styles.foto} resizeMode="cover" />
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const pontoAberto = pontos.find((p) => !p.fim);
  const pontosRecentes = pontos.slice(0, 10);
  const horasInfo = calcularHorasExtras();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Olá, {user?.nome || user?.codigo}</Text>
          <Text style={styles.headerSubtitle}>Controle de Ponto</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[
            styles.baterPontoButton,
            pontoAberto && styles.baterPontoButtonAberto,
            baterPontoLoading && styles.buttonDisabled,
          ]}
          onPress={handleBaterPonto}
          disabled={baterPontoLoading}
          activeOpacity={0.8}
        >
          {baterPontoLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.baterPontoText}>
              {pontoAberto ? 'Finalizar Ponto' : 'Bater Ponto'}
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.horasCard}>
          <Text style={styles.horasCardTitle}>Resumo de Horas</Text>
          <View style={styles.horasInfo}>
            <View style={styles.horasItem}>
              <Text style={styles.horasLabel}>Total Trabalhado</Text>
              <Text style={styles.horasValue}>{horasInfo.total.toFixed(1)}h</Text>
            </View>
            <View style={styles.horasItem}>
              <Text style={styles.horasLabel}>Horas Extras</Text>
              <Text style={[styles.horasValue, styles.horasExtras]}>
                {horasInfo.extras.toFixed(1)}h
              </Text>
            </View>
            <View style={styles.horasItem}>
              <Text style={styles.horasLabel}>Dias Trabalhados</Text>
              <Text style={styles.horasValue}>{horasInfo.dias}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Últimos Pontos</Text>

        {pontosRecentes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum ponto registrado ainda</Text>
          </View>
        ) : (
          <FlatList
            data={pontosRecentes}
            renderItem={renderPonto}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => setRefreshing(false)}
              />
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  logoutButton: {
    padding: 8,
  },
  logoutText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  baterPontoButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    minHeight: 64,
  },
  baterPontoButtonAberto: {
    backgroundColor: '#FF9500',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  baterPontoText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  pontoCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  pontoCardAberto: {
    borderColor: '#FF9500',
    borderWidth: 2,
  },
  pontoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pontoData: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  badgeAberto: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  pontoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pontoItem: {
    flex: 1,
  },
  pontoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  pontoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pontoValueAberto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
  pontoDuracao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  duracaoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  duracaoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  duracaoValueAberto: {
    color: '#FF9500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  pontoLocalizacao: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  localizacaoLabel: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  pontoFoto: {
    marginTop: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  foto: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  horasCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  horasCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  horasInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  horasItem: {
    flex: 1,
    alignItems: 'center',
  },
  horasLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  horasValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  horasExtras: {
    color: '#FF9500',
  },
});

