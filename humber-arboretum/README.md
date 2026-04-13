# 🌳 Humber Arboretum — Ecosystem Monitor

Web app acessível via QR Code para monitorização do ecossistema do Humber Arboretum.

## Estrutura do Projeto

```
humber-arboretum/
├── public/
│   └── index.html
├── src/
│   ├── data/
│   │   └── fishData.js          ← dados das espécies (substituir por API futuramente)
│   ├── components/
│   │   └── Icons.jsx            ← ícones SVG reutilizáveis
│   ├── screens/
│   │   ├── HomeScreen.jsx       ← ecrã inicial com botões de navegação 3D
│   │   ├── HomeScreen.module.css
│   │   ├── ExploreScreen.jsx    ← informações scrollable do arboretum
│   │   ├── ExploreScreen.module.css
│   │   ├── SettingsScreen.jsx   ← luminosidade, língua, notificações
│   │   ├── SettingsScreen.module.css
│   │   ├── FishScreen.jsx       ← carrossel de espécies aquáticas
│   │   └── FishScreen.module.css
│   ├── App.js                   ← router principal
│   ├── index.js                 ← entrada React
│   └── index.css                ← variáveis globais e componentes partilhados
└── package.json
```

## Instalação e arranque

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar em modo de desenvolvimento
npm start
```

A app abre em `http://localhost:3000`.

## Build para produção (QR Code)

```bash
npm run build
```

Faz upload da pasta `build/` para um servidor (Netlify, Vercel, etc.) e gera o QR Code para o URL.

## Adicionar backend no futuro

Todos os dados estão em `src/data/fishData.js`. Quando tiveres uma API, substitui o import pelo `fetch`:

```js
// Exemplo: buscar espécies da API
const [species, setSpecies] = useState([]);

useEffect(() => {
  fetch('/api/fish')
    .then(r => r.json())
    .then(setSpecies);
}, []);
```

## Ecrãs implementados

| Rota         | Ecrã             | Estado       |
|--------------|------------------|--------------|
| `/`          | Home             | ✅ Completo  |
| `/explore`   | Arboretum Info   | ✅ Completo  |
| `/settings`  | Definições       | ✅ Completo  |
| `/fish`      | Vida Aquática    | ✅ Completo  |
| `/trees`     | Árvores          | 🔜 Em breve  |
| `/birds`     | Aves             | 🔜 Em breve  |
| `/water`     | Qualidade Água   | 🔜 Em breve  |

## Dependências principais

- `react` + `react-dom` — framework UI
- `react-router-dom` v6 — navegação entre ecrãs
