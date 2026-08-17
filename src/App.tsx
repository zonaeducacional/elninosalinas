import { useState, useEffect, useMemo } from 'react';
import { fetchAllWeatherData, type NinoData, type RegionWeather } from './services/api';
import { Activity, CloudRain, ThermometerSun, MapPin, Globe2, AlertTriangle, Info, TrendingUp, Wind, Moon, Droplets, Compass, Flag, Sun, Cloud, CloudFog, CloudDrizzle, CloudLightning, Snowflake } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import Dither from '@/components/Dither';
import { ErrorBoundary } from '@/components/ErrorBoundary';

function App() {
  const [data, setData] = useState<{ nino: NinoData | null, bahia: RegionWeather | null, reconcavo: RegionWeather | null, salinas: RegionWeather | null }>({
    nino: null, bahia: null, reconcavo: null, salinas: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initData = async () => {
      try {
        const fetched = await fetchAllWeatherData();
        setData(fetched);
      } catch (err) {
        console.error('Erro ao buscar dados climáticos', err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  const isElNino = data.nino && data.nino.ocean_temperature > 26.5;

  // Format data for Recharts
  const formatChartData = (regionData: RegionWeather | null) => {
    if (!regionData) return [];
    return regionData.daily.time.map((dateStr, index) => {
      const dateParts = dateStr.split('-');
      const shortDate = `${dateParts[2]}/${dateParts[1]}`;
      return {
        name: shortDate,
        chuva: regionData.daily.precipitationSum[index],
        tempMax: regionData.daily.temperatureMax[index]
      };
    });
  };

  const formatNinoHistory = (ninoData: NinoData | null) => {
    if (!ninoData || !ninoData.historical) return [];
    return ninoData.historical.time.map((dateStr, index) => {
      const dateParts = dateStr.split('-');
      const shortDate = `${dateParts[2]}/${dateParts[1]}`;
      return {
        name: shortDate,
        temp: ninoData.historical.temperature[index]
      };
    });
  };

  const getMoonPhaseLabel = (fraction?: number) => {
    if (fraction === undefined) return "Desconhecida";
    if (fraction === 0 || fraction === 1) return "Nova";
    if (fraction > 0 && fraction < 0.25) return "Crescente";
    if (fraction === 0.25) return "Quarto Crescente";
    if (fraction > 0.25 && fraction < 0.5) return "Crescente Gibosa";
    if (fraction === 0.5) return "Cheia";
    if (fraction > 0.5 && fraction < 0.75) return "Minguante Gibosa";
    if (fraction === 0.75) return "Quarto Minguante";
    if (fraction > 0.75 && fraction < 1) return "Minguante";
    return "Calculando...";
  }

  // INMET: Média da Temperatura Máxima para Salinas da Margarida (Normal Climatológica 1991-2020)
  const inmetHistoricalMax = [28, 28, 28, 27, 26, 25, 24, 24, 25, 26, 27, 28]; // Jan(0) a Dec(11)
  const currentMonth = new Date().getMonth();
  const historicalMax = inmetHistoricalMax[currentMonth];

  const getWeatherIcon = (code: number, className: string = "w-6 h-6") => {
    if (code === 0) return <Sun className={`${className} text-yellow-400`} />;
    if (code >= 1 && code <= 3) return <Cloud className={`${className} text-slate-300`} />;
    if (code === 45 || code === 48) return <CloudFog className={`${className} text-slate-400`} />;
    if (code >= 51 && code <= 57) return <CloudDrizzle className={`${className} text-blue-300`} />;
    if (code >= 61 && code <= 67) return <CloudRain className={`${className} text-blue-400`} />;
    if (code >= 71 && code <= 77) return <Snowflake className={`${className} text-white`} />;
    if (code >= 80 && code <= 99) return <CloudLightning className={`${className} text-purple-400`} />;
    return <Sun className={`${className} text-yellow-400`} />;
  };

  const getDayOfWeek = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00Z"); // Fix timezone shift
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return days[date.getDay()];
  };

  const reconcavoChart = useMemo(() => formatChartData(data.reconcavo), [data.reconcavo]);
  const salinasChart = useMemo(() => formatChartData(data.salinas), [data.salinas]);
  const ninoHistoryChart = useMemo(() => formatNinoHistory(data.nino), [data.nino]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <Globe2 className="animate-spin text-nino-400 w-12 h-12" />
        <p className="text-nino-200 font-medium animate-pulse">Sincronizando modelos climáticos globais e locais...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 overflow-x-hidden font-sans relative pb-12">
      
      {/* Fundo Dither Animado (React Bits) */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <ErrorBoundary>
          <Dither 
            waveColor={[0.1, 0.6, 0.7]} // Cor ciano suave
            waveSpeed={0.03}
            waveAmplitude={0.3}
            colorNum={5}
          />
        </ErrorBoundary>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full p-4 md:px-8 md:py-6 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-900/60 backdrop-blur-xl border-b border-nino-500/20 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl glass-panel-nino flex items-center justify-center shadow-[0_0_20px_rgba(22,147,165,0.4)]">
            <Activity className="w-6 h-6 text-nino-200" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white text-glow-nino tracking-tight">El Niño Monitor</h1>
            <p className="text-nino-200 text-sm font-medium tracking-wide">Painel de Impacto Local vs Global</p>
          </div>
        </div>

        {/* Status Geral */}
        <div className={`glass-panel px-6 py-3 flex items-center gap-3 border-l-4 ${isElNino ? 'border-l-red-500' : 'border-l-nino-400'}`}>
          {isElNino ? <AlertTriangle className="w-5 h-5 text-red-500" /> : <Info className="w-5 h-5 text-nino-300" />}
          <div>
            <span className="block text-xs text-nino-100 uppercase tracking-widest">Status Oceânico</span>
            <span className="font-bold text-white text-sm">
              {isElNino ? 'Anomalia de Aquecimento Detectada' : 'Neutralidade Climática'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="relative z-10 max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        
        {/* LADO ESQUERDO: Macro Visão (Global e Estado) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Card 1: Pacífico com Histórico */}
          <div className={`p-6 flex flex-col gap-4 relative overflow-hidden ${isElNino ? 'glass-panel border-red-500/30 bg-red-950/20' : 'glass-panel-nino'}`}>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-nino-300" /> 
                  Oceano Pacífico
                </h2>
                <p className="text-nino-100 text-xs opacity-80">Região Niño 3.4 (Histórico 30 Dias)</p>
              </div>
              <div className="bg-black/30 px-3 py-1 rounded-lg border border-white/10 flex items-center gap-2">
                <span className="block text-3xl font-black text-white tracking-tighter">
                  {data.nino ? data.nino.ocean_temperature.toFixed(1) : '--'}
                </span>
                <span className="text-lg text-nino-200 font-bold">°C</span>
              </div>
            </div>

            <div className="h-48 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ninoHistoryChart} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 10}} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={20} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 10}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(69, 181, 196, 0.3)', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <ReferenceLine y={26.5} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Limiar El Niño (26.5°C)', fill: '#ef4444', fontSize: 10 }} />
                  <Line 
                    type="monotone" 
                    dataKey="temp" 
                    name="Temperatura (°C)" 
                    stroke={isElNino ? "#ef4444" : "#45b5c4"} 
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 p-3 rounded-xl bg-slate-950/50 border border-nino-400/10">
              <p className="text-sm text-nino-100 leading-relaxed flex items-start gap-2">
                <TrendingUp className="w-5 h-5 text-nino-300 shrink-0" />
                <span>O gráfico acima rastreia o <strong>advento do El Niño</strong>. Se a linha cruzar de forma consistente o limiar vermelho (26.5°C), isso confirma o fenômeno alterando o clima global.</span>
              </p>
            </div>
          </div>

          {/* Card 2: Bahia */}
          <div className="glass-panel p-6 border-t-2 border-t-nino-500">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-nino-400" /> 
              Estado da Bahia
            </h2>
            <p className="text-nino-100 text-xs opacity-80">Média Geral Atual</p>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="flex flex-col gap-1">
                <span className="text-nino-300 text-xs uppercase tracking-widest flex items-center gap-1">
                  <ThermometerSun className="w-4 h-4" /> Temp Atual
                </span>
                <span className="text-3xl font-black text-white">{data.bahia?.currentTemp.toFixed(1)}°</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-nino-300 text-xs uppercase tracking-widest flex items-center gap-1">
                  <CloudRain className="w-4 h-4" /> Precipitação
                </span>
                <span className="text-3xl font-black text-white">{data.bahia?.currentPrecipitation.toFixed(1)}<span className="text-lg text-nino-200 ml-1">mm</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* LADO DIREITO: Micro Visão (Recôncavo e Salinas com Gráficos) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Card 3: Salinas da Margarida (COMPLETO) */}
          <div className="glass-panel p-6 lg:p-8 border-l-4 border-l-nino-300">
            <div className="flex flex-col md:flex-row justify-between md:items-start gap-6 mb-8">
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-nino-300 fill-nino-500/20" />
                    Salinas da Margarida
                  </h2>
                  <p className="text-nino-200 mt-1 text-sm">Monitoramento e Previsão Local Completa</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="bg-nino-500/10 border border-nino-500/30 px-4 py-2 rounded-xl flex items-center gap-2 w-fit">
                    <ThermometerSun className="w-5 h-5 text-nino-200" />
                    <span className="font-bold text-lg text-white">{data.salinas?.currentTemp.toFixed(1)}°C</span>
                  </div>
                  
                  {/* Comparador Histórico (Desvio Térmico) */}
                  {data.salinas && (
                    <div className="bg-slate-900/80 border border-white/10 px-4 py-2 rounded-xl flex items-center gap-3 w-fit">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Máx. Hoje vs INMET (Média Histórica)</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{data.salinas.daily.temperatureMax[0].toFixed(1)}°C</span>
                          <span className="text-xs text-slate-500">vs {historicalMax}°C</span>
                          {(() => {
                            const diff = data.salinas.daily.temperatureMax[0] - historicalMax;
                            const isHot = diff > 0;
                            return (
                              <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${isHot ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                {isHot ? '+' : ''}{diff.toFixed(1)}°C {isHot ? 'Acima' : 'Abaixo'}
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Mapa de Salinas */}
              <div className="w-full md:w-56 h-32 rounded-xl overflow-hidden border border-white/10 shadow-lg relative shrink-0">
                <img 
                  src="https://con3ktar.nekoweb.org/salinas.png" 
                  alt="Mapa de Salinas da Margarida" 
                  className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none"></div>
              </div>
            </div>

            {/* Micro-Painel: Ventos, Maré, Lua */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="p-3 bg-slate-900/50 rounded-xl border border-nino-500/10 flex flex-col gap-1 items-center text-center">
                <Wind className="w-5 h-5 text-nino-300 mb-1" />
                <span className="text-sm font-bold text-white">{data.salinas?.windSpeed?.toFixed(1)} km/h</span>
                <span className="text-[10px] text-nino-200 uppercase">Vento</span>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-xl border border-nino-500/10 flex flex-col gap-1 items-center text-center">
                <Compass className="w-5 h-5 text-nino-300 mb-1" />
                <span className="text-sm font-bold text-white">{data.salinas?.windDirection}°</span>
                <span className="text-[10px] text-nino-200 uppercase">Direção Vento</span>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-xl border border-nino-500/10 flex flex-col gap-1 items-center text-center">
                <Droplets className="w-5 h-5 text-blue-400 mb-1" />
                <span className="text-sm font-bold text-white">{data.salinas?.waveHeight ? `${data.salinas.waveHeight.toFixed(2)}m` : '--'}</span>
                <span className="text-[10px] text-blue-200 uppercase">Ondulação / Maré</span>
              </div>
              <div className="p-3 bg-slate-900/50 rounded-xl border border-nino-500/10 flex flex-col gap-1 items-center text-center">
                <Moon className="w-5 h-5 text-nino-200 mb-1" />
                <span className="text-sm font-bold text-white">{getMoonPhaseLabel(data.salinas?.moonPhase)}</span>
                <span className="text-[10px] text-nino-200 uppercase">Fase da Lua</span>
              </div>
            </div>

            {/* Balneabilidade Praias */}
            {data.salinas?.beaches && data.salinas.beaches.length > 0 && (
              <div className="mb-8 p-5 rounded-xl border bg-slate-900/50 border-nino-500/20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Flag className="w-5 h-5 text-nino-300" />
                    <h4 className="text-white font-bold text-sm uppercase tracking-wide">Balneabilidade (INEMA)</h4>
                  </div>
                  
                  {/* Legenda de Bolinhas */}
                  <div className="flex items-center gap-3 bg-slate-950/50 px-3 py-1.5 rounded-lg border border-white/5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                      <span className="text-[10px] text-nino-100 uppercase font-semibold">Própria</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.6)]"></div>
                      <span className="text-[10px] text-nino-100 uppercase font-semibold">Análise</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
                      <span className="text-[10px] text-nino-100 uppercase font-semibold">Imprópria</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {data.salinas.beaches.map((beach, idx) => (
                    <div key={idx} className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2
                      ${beach.status === 'Própria' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 
                        beach.status === 'Imprópria' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'}
                    `}>
                      <div className={`w-2.5 h-2.5 rounded-full ${
                        beach.status === 'Própria' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 
                        beach.status === 'Imprópria' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 
                        'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.6)]'
                      }`}></div>
                      {beach.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Previsão Estendida 7 Dias Nativa */}
            {data.salinas && (
              <div className="mb-8 p-5 rounded-xl border bg-slate-900/50 border-nino-500/20">
                <h3 className="text-nino-200 text-sm font-medium mb-4 uppercase tracking-widest flex items-center gap-2">
                  <ThermometerSun className="w-4 h-4" /> Previsão Estendida (7 Dias)
                </h3>
                <div className="grid grid-cols-7 gap-2 overflow-x-auto pb-2">
                  {data.salinas.daily.time.slice(0, 7).map((dateStr, idx) => (
                    <div key={idx} className="flex flex-col items-center justify-between p-2 rounded-lg bg-slate-950 border border-white/5 min-w-[60px] gap-2">
                      <span className="text-xs text-nino-100 font-bold uppercase">{idx === 0 ? 'Hoje' : getDayOfWeek(dateStr)}</span>
                      {getWeatherIcon(data.salinas!.daily.weathercode[idx], "w-8 h-8 drop-shadow-md")}
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-black text-white">{data.salinas!.daily.temperatureMax[idx].toFixed(0)}°</span>
                        <span className="text-xs text-nino-300/70 font-semibold">{data.salinas!.daily.temperatureMin[idx].toFixed(0)}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h3 className="text-nino-200 text-sm font-medium mb-4 uppercase tracking-widest">Previsão de Chuva Acumulada (Próximos Dias)</h3>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salinasChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: '#0f172a', opacity: 0.4}}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(69, 181, 196, 0.3)', borderRadius: '12px', color: '#fff' }}
                  />
                  <Bar dataKey="chuva" name="Chuva (mm)" fill="#45b5c4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Tabela de Climatologia Anual */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <h3 className="text-nino-200 text-sm font-medium mb-4 uppercase tracking-widest flex items-center gap-2">
                <ThermometerSun className="w-4 h-4" /> Normais Climatológicas (Média Histórica)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { period: 'Jan a Mar', min: '25°C', max: '28°C a 30°C', desc: 'Alto Verão (Quente e ensolarado)', icon: <Sun className="w-5 h-5 text-orange-400" />, bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                  { period: 'Abr a Jun', min: '23°C', max: '26°C a 27°C', desc: 'Outono/Inverno (Maiores chuvas)', icon: <CloudRain className="w-5 h-5 text-blue-400" />, bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
                  { period: 'Jul a Set', min: '22°C', max: '24°C a 25°C', desc: 'Inverno (Ventos fortes, mar frio)', icon: <Wind className="w-5 h-5 text-cyan-400" />, bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
                  { period: 'Out a Dez', min: '23° a 24°', max: '26°C a 28°C', desc: 'Primavera (Aquecimento gradual)', icon: <ThermometerSun className="w-5 h-5 text-yellow-400" />, bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
                ].map((item, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border ${item.border} bg-slate-950/50 flex items-start gap-4 hover:${item.bg} transition-colors duration-300`}>
                    <div className={`p-2 rounded-lg ${item.bg}`}>
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-sm mb-1">{item.period}</h4>
                      <div className="flex gap-3 text-xs font-semibold mb-1">
                        <span className="text-blue-300">Min: {item.min}</span>
                        <span className="text-red-300">Máx: {item.max}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Card 4: Recôncavo Baiano */}
          <div className="glass-panel p-6 lg:p-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Activity className="w-6 h-6 text-nino-400" />
                  Recôncavo Baiano
                </h2>
                <p className="text-nino-200 mt-1 text-sm">Tendência de Temperatura Máxima</p>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reconcavoChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis domain={['auto', 'auto']} stroke="#64748b" tick={{fill: '#94a3b8', fontSize: 12}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(69, 181, 196, 0.3)', borderRadius: '12px', color: '#fff' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="tempMax" 
                    name="Temp. Máxima (°C)" 
                    stroke="#a0ded6" 
                    strokeWidth={4} 
                    dot={{ fill: '#1693a5', strokeWidth: 2, r: 4 }} 
                    activeDot={{ r: 8 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </main>

      {/* Footer / Fontes de Dados */}
      <footer className="relative z-10 max-w-7xl mx-auto p-4 md:px-8 pb-8 mt-4">
        <div className="glass-panel p-5 flex flex-col items-center justify-center gap-3 text-center border-t border-white/10">
          <div className="flex items-center gap-2 text-nino-400 opacity-80">
            <Info className="w-5 h-5" />
            <h4 className="font-bold text-sm uppercase tracking-widest">Fontes de Dados</h4>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-wide max-w-3xl leading-relaxed">
            <strong className="text-slate-300">Tempo Real:</strong> Meteorologia Global e Marítima fornecidos por <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="text-nino-400 hover:text-nino-300 underline underline-offset-2">Open-Meteo API</a>. 
            Balneabilidade costeira extraída via satélite/proxy com base nas métricas do <a href="http://www.inema.ba.gov.br/" target="_blank" rel="noreferrer" className="text-nino-400 hover:text-nino-300 underline underline-offset-2">INEMA-BA</a>.
            <br className="my-1"/>
            <strong className="text-slate-300">Dados Históricos:</strong> Comparação climatológica derivada das Normais Climatológicas (1991-2020) do <a href="https://portal.inmet.gov.br/" target="_blank" rel="noreferrer" className="text-nino-400 hover:text-nino-300 underline underline-offset-2">INMET</a> integradas ao dataset reanalysis ERA5.
          </p>
        </div>
      </footer>

    </div>
  );
}

export default App;
