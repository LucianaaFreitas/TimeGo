import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { User, Ponto } from '../types';

interface AuthContextType {
  user: User | null;
  login: (codigo: string) => Promise<void>;
  logout: () => Promise<void>;
  pontos: Ponto[];
  baterPonto: () => Promise<void>;
  finalizarPonto: (pontoId: string) => Promise<void>;
  gerarPontosExemplo: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = 'user';
const PONTOS_KEY = 'pontos';

// Helper para storage compatível com web e mobile
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
    loadPontos();
  }, []);

  const loadUser = async () => {
    try {
      const userJson = await storage.getItem(USER_KEY);
      if (userJson) {
        const userData = JSON.parse(userJson);
        setUser(userData);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPontos = async () => {
    try {
      const pontosJson = await storage.getItem(PONTOS_KEY);
      if (pontosJson) {
        const pontosData = JSON.parse(pontosJson);
        setPontos(pontosData.map((p: any) => ({
          ...p,
          inicio: new Date(p.inicio),
          fim: p.fim ? new Date(p.fim) : undefined,
        })));
      }
    } catch (error) {
      console.error('Erro ao carregar pontos:', error);
    }
  };

  const gerarPontosExemplo = (userId: string): Ponto[] => {
    const hoje = new Date();
    const pontos: Ponto[] = [];
    
    // Gerar aproximadamente 30 pontos (últimos dias úteis)
    let diasGerados = 0;
    let i = 0;
    const diasComExtras: number[] = []; // Armazenar índices dos dias com extras
    
    while (diasGerados < 30 && i < 45) {
      const data = new Date(hoje);
      data.setDate(data.getDate() - i);
      
      // Pular fins de semana (sábado = 6, domingo = 0)
      const diaSemana = data.getDay();
      if (diaSemana === 0 || diaSemana === 6) {
        i++;
        continue;
      }
      
      let horasInicio = 8;
      let horasFim = 17;
      let minutosInicio = Math.floor(Math.random() * 30); // 0-29 minutos
      let minutosFim = Math.floor(Math.random() * 30); // 0-29 minutos
      
      // Garantir 3 dias com horas extras (trabalhando mais de 8 horas)
      const terExtras = diasComExtras.length < 3 && (diasGerados % 10 === 0 || Math.random() > 0.7);
      
      if (terExtras) {
        diasComExtras.push(diasGerados);
        horasInicio = 7 + Math.floor(Math.random() * 2); // 7 ou 8
        horasFim = 19 + Math.floor(Math.random() * 2); // 19 ou 20
        minutosInicio = Math.floor(Math.random() * 20); // 0-19 minutos
        minutosFim = Math.floor(Math.random() * 30); // 0-29 minutos
      } else {
        // Dias normais com variação
        horasInicio = 7 + Math.floor(Math.random() * 3); // 7, 8 ou 9
        horasFim = 16 + Math.floor(Math.random() * 3); // 16, 17 ou 18
      }
      
      const inicio = new Date(data);
      inicio.setHours(horasInicio, minutosInicio, 0, 0);
      
      const fim = new Date(data);
      fim.setHours(horasFim, minutosFim, 0, 0);
      
      pontos.push({
        id: `exemplo-${diasGerados}-${Date.now()}-${Math.random()}`,
        inicio,
        fim,
        userId,
        localizacao: 'Goiânia, GO',
      });
      
      diasGerados++;
      i++;
    }
    
    return pontos.sort((a, b) => b.inicio.getTime() - a.inicio.getTime());
  };

  const savePontos = async (novosPontos: Ponto[]) => {
    try {
      await storage.setItem(PONTOS_KEY, JSON.stringify(novosPontos));
      setPontos(novosPontos);
    } catch (error) {
      console.error('Erro ao salvar pontos:', error);
    }
  };

  const login = async (codigo: string) => {
    if (!codigo.trim()) {
      throw new Error('Código não pode estar vazio');
    }
    
    const codigoLimpo = codigo.trim();
    const userData: User = {
      codigo: codigoLimpo,
      nome: 'Luciana Lopes', // Nome padrão para demonstração
    };
    
    try {
      await storage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);
      
      // Se o código for "luci2311" ou não houver pontos salvos, gerar exemplos
      const pontosExistentes = await storage.getItem(PONTOS_KEY);
      if (codigoLimpo.toLowerCase() === 'luci2311' || !pontosExistentes) {
        const pontosExemplo = gerarPontosExemplo(userData.codigo);
        await savePontos(pontosExemplo);
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      throw error;
    }
  };

  const gerarPontosExemploPublico = async () => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }
    const pontosExemplo = gerarPontosExemplo(user.codigo);
    await savePontos(pontosExemplo);
  };

  const logout = async () => {
    try {
      await storage.removeItem(USER_KEY);
      setUser(null);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const obterLocalizacao = async (): Promise<string> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return 'Localização não permitida';
      }

      // Timeout de 5 segundos para não travar
      const locationPromise = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced, // Menos preciso = mais rápido
        timeout: 5000,
      });

      const location = await Promise.race([
        locationPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
      ]);

      if (!location) {
        return 'Localização não obtida';
      }

      // Tenta obter endereço, mas não bloqueia se falhar
      try {
        const reverseGeocode = await Promise.race([
          Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
        ]);

        if (reverseGeocode && reverseGeocode.length > 0) {
          const address = reverseGeocode[0];
          const cidade = address.city || address.subAdministrativeArea || '';
          const estado = address.region || address.administrativeArea || '';
          return cidade && estado ? `${cidade}, ${estado}` : cidade || estado || 'Localização obtida';
        }
      } catch (error) {
        // Se falhar o reverse geocode, retorna apenas coordenadas
        return 'Localização obtida';
      }

      return 'Localização obtida';
    } catch (error) {
      console.error('Erro ao obter localização:', error);
      return 'Erro ao obter localização';
    }
  };

  const capturarFoto = async (): Promise<string | undefined> => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return undefined;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.3,
        exif: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0].uri;
      }

      return undefined;
    } catch (error) {
      console.error('Erro ao capturar foto:', error);
      return undefined;
    }
  };

  const baterPonto = async () => {
    if (!user) {
      throw new Error('Usuário não autenticado');
    }

    // Captura foto primeiro (mais rápido)
    const foto = await capturarFoto();
    
    // Tenta obter localização, mas não bloqueia se demorar (timeout de 3s)
    let localizacao: string | undefined;
    try {
      const localizacaoPromise = obterLocalizacao();
      const timeoutPromise = new Promise<string>((resolve) => 
        setTimeout(() => resolve(''), 3000)
      );
      const resultado = await Promise.race([localizacaoPromise, timeoutPromise]);
      localizacao = resultado || undefined;
    } catch (error) {
      console.error('Erro ao obter localização:', error);
      localizacao = undefined;
    }
    
    // Cria o ponto imediatamente
    const novoPonto: Ponto = {
      id: Date.now().toString(),
      inicio: new Date(),
      userId: user.codigo,
      localizacao: localizacao && localizacao.trim() ? localizacao : undefined,
      foto,
    };

    const novosPontos = [novoPonto, ...pontos];
    await savePontos(novosPontos);
  };

  const finalizarPonto = async (pontoId: string) => {
    const novosPontos = pontos.map((ponto) =>
      ponto.id === pontoId && !ponto.fim
        ? { ...ponto, fim: new Date() }
        : ponto
    );
    await savePontos(novosPontos);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        pontos,
        baterPonto,
        finalizarPonto,
        gerarPontosExemplo: gerarPontosExemploPublico,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}

