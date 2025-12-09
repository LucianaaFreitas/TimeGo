# TimeGo - Controle de Ponto

Aplicativo mobile para controle de ponto de trabalho desenvolvido com React Native e Expo.

## 📋 Funcionalidades

- ✅ Login com código de identificação
- ✅ Bater ponto com captura de foto e localização
- ✅ Visualização de pontos registrados
- ✅ Cálculo de horas trabalhadas e horas extras
- ✅ Histórico dos últimos pontos batidos
- ✅ Persistência de dados local

## 🚀 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (instalado globalmente)
- [Expo Go](https://expo.dev/client) no seu dispositivo móvel (iOS ou Android)

## 📦 Instalação

1. **Clone o repositório ou navegue até a pasta do projeto:**
   ```bash
   cd TimeGo
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```
   ou
   ```bash
   yarn install
   ```

## 🏃 Como Executar

### Opção 1: Usando Expo Go (Recomendado para desenvolvimento)

1. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm start
   ```
   ou
   ```bash
   yarn start
   ```

2. **Escaneie o QR Code:**
   - **iOS**: Use a câmera do iPhone para escanear o QR code
   - **Android**: Use o app Expo Go para escanear o QR code

3. **Ou execute diretamente:**
   ```bash
   # Para iOS
   npm run ios
   
   # Para Android
   npm run android
   
   # Para Web
   npm run web
   ```

### Opção 2: Usando Emulador/Simulador

**iOS (apenas no macOS):**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```
**Expo:**
```bash
 npm start --clear
```

**Web:**
```bash
npm run web
```

## 🔑 Como Usar

1. **Login:**
   - Digite qualquer código de identificação para fazer login
   - Use o código **"luci2311"** para ver pontos de exemplo pré-carregados

2. **Bater Ponto:**
   - Clique no botão "Bater Ponto"
   - Permita o acesso à câmera e localização quando solicitado
   - Tire uma foto (opcional, pode cancelar)
   - O ponto será registrado automaticamente

3. **Finalizar Ponto:**
   - Se você tiver um ponto aberto, clique em "Finalizar Ponto"
   - O ponto será fechado com a hora atual

4. **Visualizar Histórico:**
   - Veja os últimos pontos registrados na lista
   - Cada ponto mostra:
     - Data e horário de início e fim
     - Duração trabalhada
     - Localização (se disponível)
     - Foto (se capturada)

5. **Resumo de Horas:**
   - Veja o total de horas trabalhadas
   - Horas extras calculadas automaticamente
   - Número de dias trabalhados

## 🛠️ Tecnologias Utilizadas

- **React Native** - Framework mobile
- **Expo** - Plataforma de desenvolvimento
- **Expo Router** - Navegação
- **TypeScript** - Tipagem estática
- **Expo Secure Store** - Armazenamento seguro
- **Expo Location** - Geolocalização
- **Expo Image Picker** - Captura de fotos

## 📱 Permissões Necessárias

O app solicita as seguintes permissões:

- **Câmera**: Para capturar foto ao bater o ponto
- **Localização**: Para registrar onde o ponto foi batido

## 📂 Estrutura do Projeto

```
TimeGo/
├── src/
│   ├── app/           # Telas (Expo Router)
│   │   ├── index.tsx  # Tela de login
│   │   └── home.tsx   # Tela principal
│   ├── context/       # Contextos React
│   │   └── AuthContext.tsx
│   └── types/         # Tipos TypeScript
│       └── index.ts
├── assets/            # Imagens e recursos
├── app.json          # Configuração do Expo
└── package.json      # Dependências
```

## 🐛 Solução de Problemas

### Erro ao instalar dependências
```bash
# Limpe o cache e reinstale
rm -rf node_modules
npm cache clean --force
npm install
```

### Erro ao iniciar o servidor
```bash
# Limpe o cache do Expo
npx expo start --clear
```

### Problemas com permissões
- Certifique-se de que as permissões de câmera e localização estão habilitadas nas configurações do dispositivo

### Erro de módulos não encontrados
```bash
# Reinstale as dependências
rm -rf node_modules
npm install
npx expo start --clear
```

## 📝 Scripts Disponíveis

- `npm start` - Inicia o servidor de desenvolvimento
- `npm run ios` - Executa no iOS Simulator
- `npm run android` - Executa no Android Emulator
- `npm run web` - Executa no navegador

## 🔒 Segurança

- Os dados são armazenados localmente no dispositivo
- Usa Expo Secure Store para armazenamento seguro (iOS/Android)
- Usa localStorage na web

## 📄 Licença

Este projeto é privado.

## 👨‍💻 Desenvolvimento

Para contribuir ou reportar problemas, entre em contato com a equipe de desenvolvimento.

---

**Desenvolvido com ❤️ usando React Native e Expo**

